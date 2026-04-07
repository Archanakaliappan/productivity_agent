from fastapi import FastAPI, HTTPException, Query, Header, Request, status
from pydantic import BaseModel
from dotenv import load_dotenv
import os
import httpx
from datetime import datetime, timedelta
import pytz
from openai import OpenAI
from google import genai as google_genai
from google.genai.types import GenerateContentConfig
from google.oauth2 import service_account
from googleapiclient.discovery import build
import pickle
from pathlib import Path

load_dotenv()

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Multi-Agent Productivity Assistant - Backend (Grok + Gemini Fallback)")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("FRONTEND_URL", "http://localhost:5173"),
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ====================== LAZY INITIALIZATION ======================
def get_grok_client():
    api_key = os.getenv("OPENAI_API_KEY") or os.getenv("GROK_API_KEY")
    if not api_key:
        print("⚠️ WARNING: OPENAI_API_KEY is missing. Grok disabled.")
        return None
    try:
        return OpenAI(api_key=api_key, base_url="https://api.x.ai/v1")
    except Exception as e:
        print(f"⚠️ GROK CLIENT INIT ERROR: {e}")
        return None

def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("⚠️ WARNING: GEMINI_API_KEY is missing. Gemini disabled.")
        return None
    try:
        return google_genai.Client(api_key=api_key)
    except Exception as e:
        print(f"⚠️ GEMINI INIT ERROR: {e}")
        return None

# ====================== GOOGLE CALENDAR SETUP ======================
KOLKATA_TZ = pytz.timezone('Asia/Kolkata')
SCOPES = ['https://www.googleapis.com/auth/calendar.events']

# Load Service Account credentials
SA_KEY_PATH = os.getenv("SA_KEY_PATH", "sa-key.json")
creds = None
calendar_service = None

try:
    if os.path.exists(SA_KEY_PATH):
        print(f"📄 Loading service account from {SA_KEY_PATH}...")
        creds = service_account.Credentials.from_service_account_file(
            SA_KEY_PATH, scopes=SCOPES
        )
    elif os.path.exists("token.pickle"):
        print("📄 Loading token.pickle fallback...")
        with open("token.pickle", "rb") as token:
            creds = pickle.load(token)

    if creds:
        calendar_service = build('calendar', 'v3', credentials=creds)
        print("📅 Google Calendar service initialized successfully.")
    else:
        print("⚠️ WARNING: No Google Calendar credentials found. Calendar features will fail.")
except Exception as e:
    print(f"❌ CRITICAL ERROR initializing Google Calendar: {e}")
    print("⚠️ App will continue to start, but Calendar features are DISABLED.")
    calendar_service = None

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

print("✅ Backend started with Grok + Gemini Fallback")

# ====================== MODELS ======================
class TaskExtraction(BaseModel):
    task: str
    date: str
    time: str
    duration_minutes: int = 60
    task_type: str
    priority: str

class UserInput(BaseModel):
    message: str
    user_id: str = None

class APIResponse(BaseModel):
    user_input: str
    extracted_task: TaskExtraction
    final_time_12hr: str
    conflict_detected: bool
    rescheduled: bool
    note: str
    event_link: str = None
    event_id: str = None
    ai_provider: str = "unknown"

def to_12hr(time_str: str):
    try:
        t = datetime.strptime(time_str, "%H:%M")
        return t.strftime("%I:%M %p")
    except:
        return time_str

# ====================== CONFLICT & RESCHEDULE LOGIC (unchanged) ======================
def check_conflict(task_date: str, task_time: str, duration: int):
    try:
        proposed_naive = datetime.fromisoformat(f"{task_date}T{task_time}:00")
        proposed_start = KOLKATA_TZ.localize(proposed_naive)
        proposed_end = proposed_start + timedelta(minutes=duration)

        day_start = KOLKATA_TZ.localize(datetime.fromisoformat(f"{task_date}T00:00:00"))
        day_end = KOLKATA_TZ.localize(datetime.fromisoformat(f"{task_date}T23:59:59"))

        events_result = calendar_service.events().list(
            calendarId='primary',
            timeMin=day_start.isoformat(),
            timeMax=day_end.isoformat(),
            singleEvents=True,
            orderBy='startTime'
        ).execute()

        for event in events_result.get('items', []):
            start_str = event.get('start', {}).get('dateTime')
            end_str = event.get('end', {}).get('dateTime')
            if start_str and end_str:
                event_start = datetime.fromisoformat(start_str.replace('Z', '+00:00'))
                event_end = datetime.fromisoformat(end_str.replace('Z', '+00:00'))
                if event_start.tzinfo is None:
                    event_start = KOLKATA_TZ.localize(event_start)
                if event_end.tzinfo is None:
                    event_end = KOLKATA_TZ.localize(event_end)

                if proposed_start < event_end and proposed_end > event_start:
                    return True, event.get('summary', 'Busy slot')
        return False, None
    except Exception as e:
        print(f"Conflict check error: {e}")
        return False, None

def find_next_free_slot(task_date: str, start_time: str, duration: int):
    try:
        current = datetime.strptime(start_time, "%H:%M")
        for i in range(1, 8):
            shifted = current + timedelta(hours=i)
            time_str = shifted.strftime("%H:%M")
            conflict, _ = check_conflict(task_date, time_str, duration)
            if not conflict:
                return time_str
        return None
    except:
        return None

# ====================== MAIN ENDPOINT ======================
@app.post("/process-task")
async def process_task(input_data: UserInput):
    print(f"\n📥 Received: {input_data.message}")

    today = datetime.now().strftime("%Y-%m-%d")
    tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")

    prompt = f"""
    You are a smart productivity assistant.
    Extract the task from this message: "{input_data.message}"
    Today's date: {today}
    Tomorrow: {tomorrow}
    Return ONLY valid JSON with these fields:
    - task (short title)
    - date (YYYY-MM-DD)
    - time (HH:MM in 24 hour format)
    - duration_minutes (default 60)
    - task_type (work, side_hustle, personal, study, health, other)
    - priority (high, medium, low)
    """

    try:
        # Try Grok first
        try:
            client = get_grok_client()
            if not client:
                raise Exception("Grok client unavailable")
            response = client.chat.completions.create(
                model="grok-beta",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                response_format={"type": "json_object"}
            )
            task_data = response.choices[0].message.content
            ai_provider = "grok"
            print("✅ Used Grok successfully")
        except Exception as grok_error:
            print(f"Grok failed: {grok_error}. Falling back to Gemini...")
            # Fallback to Gemini
            g_client = get_gemini_client()
            if not g_client:
                raise Exception("Both AI providers are unavailable/missing keys.")
            gemini_response = g_client.models.generate_content(
                model="gemini-2.5-flash-lite",
                contents=[prompt],
                config=GenerateContentConfig(
                    temperature=0.1,
                    response_mime_type="application/json",
                    response_schema=TaskExtraction
                )
            )
            task_data = gemini_response.text
            ai_provider = "gemini"
            print("✅ Used Gemini fallback")

        task = TaskExtraction.model_validate_json(task_data)

        # Conflict detection & rescheduling
        conflict, conflicting_event = check_conflict(task.date, task.time, task.duration_minutes)
        rescheduled = False
        final_time = task.time
        note = f"AI Provider: {ai_provider.upper()} | "

        if conflict:
            if task.priority.lower() == "high":
                note += f"High priority task kept at original time despite conflict."
            else:
                new_time = find_next_free_slot(task.date, task.time, task.duration_minutes)
                if new_time:
                    final_time = new_time
                    rescheduled = True
                    note += f"Conflict resolved → Moved to {to_12hr(new_time)}"
                else:
                    note += "Conflict detected. No free slot found."
        else:
            note += "No conflict. Scheduled successfully."

        # Create Calendar Event First to get ID
        start_naive = datetime.fromisoformat(f"{task.date}T{final_time}:00")
        start_dt = KOLKATA_TZ.localize(start_naive)
        end_dt = start_dt + timedelta(minutes=task.duration_minutes)

        event = {
            'summary': task.task,
            'description': f"Type: {task.task_type} | Priority: {task.priority}\nOriginal: {input_data.message}\nNote: {note}",
            'start': {'dateTime': start_dt.isoformat(), 'timeZone': 'Asia/Kolkata'},
            'end': {'dateTime': end_dt.isoformat(), 'timeZone': 'Asia/Kolkata'},
        }

        created = calendar_service.events().insert(calendarId='primary', body=event).execute()
        event_id = created.get('id')
        event_link = created.get('htmlLink')

        # Save to Supabase
        headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {SUPABASE_ANON_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            **task.model_dump(), 
            "user_message": input_data.message, 
            "final_time": final_time, 
            "note": note,
            "event_id": event_id,
            "user_id": input_data.user_id # Secure capture
        }
        async with httpx.AsyncClient() as http_client:
            await http_client.post(f"{SUPABASE_URL}/rest/v1/tasks", headers=headers, json=payload)



        return APIResponse(
            user_input=input_data.message,
            extracted_task=task,
            final_time_12hr=to_12hr(final_time),
            conflict_detected=conflict,
            rescheduled=rescheduled,
            note=note,
            event_link=event_link,
            event_id=event_id,
            ai_provider=ai_provider
        )

    except Exception as e:
        print(f"❌ Main Error: {str(e)}")
        return {"error": str(e), "note": "Check terminal logs for details"}

# ====================== DELETION ENDPOINTS ======================
@app.delete("/delete-event/{event_id}")
async def delete_event(event_id: str, x_user_id: str = Header(None)):
    if not x_user_id:
        return {"error": "Unauthorized: x-user-id header missing"}
    try:
        # Delete from Google Calendar
        try:
            calendar_service.events().delete(calendarId='primary', eventId=event_id).execute()
        except Exception as gcal_err:
            print(f"Warning: Could not delete from Google Calendar: {gcal_err}")
            
        # Delete from Supabase
        headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {SUPABASE_ANON_KEY}",
        }
        async with httpx.AsyncClient() as client:
            await client.delete(f"{SUPABASE_URL}/rest/v1/tasks?event_id=eq.{event_id}&user_id=eq.{x_user_id}", headers=headers)
            
        return {"status": "success", "message": "Event deleted from Google Calendar and Supabase."}
    except Exception as e:
        print(f"Delete Error: {e}")
        return {"error": str(e)}

@app.delete("/bulk-delete-events")
async def bulk_delete_events(start_date: str, end_date: str, x_user_id: str = Header(None)):
    if not x_user_id:
        return {"error": "Unauthorized: x-user-id header missing"}
    try:
        headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {SUPABASE_ANON_KEY}"
        }
        async with httpx.AsyncClient() as client:
            # 1. Fetch `event_id`s from Supabase matching the date range and user_id
            resp = await client.get(f"{SUPABASE_URL}/rest/v1/tasks?date=gte.{start_date}&date=lte.{end_date}&user_id=eq.{x_user_id}&select=event_id", headers=headers)
            if resp.status_code == 200:
                tasks = resp.json()
                for t in tasks:
                    eid = t.get('event_id')
                    if eid:
                        try:
                            # 2. Delete each from Google Calendar
                            calendar_service.events().delete(calendarId='primary', eventId=eid).execute()
                        except Exception as ce:
                            print(f"Warning: Could not delete calendar event {eid}. {ce}")

            # 3. Bulk delete from Supabase Database
            await client.delete(f"{SUPABASE_URL}/rest/v1/tasks?date=gte.{start_date}&date=lte.{end_date}&user_id=eq.{x_user_id}", headers=headers)
            
        return {"status": "success", "message": f"Events between {start_date} and {end_date} deleted."}
    except Exception as e:
        print(f"Bulk Delete Error: {e}")
        return {"error": str(e)}

@app.get("/tasks")
async def get_all_tasks(x_user_id: str = Header(None)):
    if not x_user_id:
        return {"error": "Unauthorized: x-user-id header missing"}
    
    headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {SUPABASE_ANON_KEY}"
    }
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{SUPABASE_URL}/rest/v1/tasks?user_id=eq.{x_user_id}&order=date.desc.nullslast", headers=headers)
        if resp.status_code == 200:
            return resp.json()
        return {"error": "Failed to fetch tasks"}

@app.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.get("/")
async def root():
    return {"status": "✅ Backend is running with Grok + Gemini Fallback"}