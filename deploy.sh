#!/bin/bash
# deploy.sh - Cloud Run Deployment Script
set -e

# --- CONFIGURATION ---
PROJECT_ID="productivityagent-492608"
REGION="us-central1"
BACKEND_NAME="agent-backend"
FRONTEND_NAME="agent-frontend"

# Load environment variables from .env to make them available to gcloud
if [ -f .env ]; then
  set -a
  source .env
  set +a
fi

# --- STRICT VALIDATION ---
echo "🔍 Validating environment..."
if [[ -z "$SUPABASE_URL" ]]; then
    echo "❌ ERROR: SUPABASE_URL is not set! Please check your .env file in Cloud Shell."
    exit 1
fi
if [[ -z "$SUPABASE_ANON_KEY" ]]; then
    echo "❌ ERROR: SUPABASE_ANON_KEY is not set! Please check your .env file in Cloud Shell."
    exit 1
fi
echo "✅ Environment variables loaded successfully."

echo "--------------------------------------------------------"
echo "🚀 Cloud Run Deployment: $PROJECT_ID"
echo "--------------------------------------------------------"
read -p "Do you want to proceed with the deployment? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled."
    exit 1
fi

# 1. Enable APIs
echo "🔧 Enabling Google Cloud APIs..."
gcloud services enable run.googleapis.com \
    artifactregistry.googleapis.com \
    secretmanager.googleapis.com \
    cloudbuild.googleapis.com

# 2. Secret Manager for sa-key.json
if ! gcloud secrets describe sa-key --project=$PROJECT_ID >/dev/null 2>&1; then
    echo "🔑 Creating secret 'sa-key'..."
    if [ ! -f "sa-key.json" ]; then
        echo "❌ Error: sa-key.json not found in project root!"
        exit 1
    fi
    gcloud secrets create sa-key --data-file="sa-key.json" --project=$PROJECT_ID
else
    echo "✅ Secret 'sa-key' already exists. Updating with latest local file..."
    gcloud secrets versions add sa-key --data-file="sa-key.json" --project=$PROJECT_ID
fi

# 3. Deploy Backend
echo "📦 Deploying Backend ($BACKEND_NAME)..."
# Ensure the correct Dockerfile is used by copying it
cp Dockerfile.backend Dockerfile

# Using placeholders for keys - these should be set via environment or secret manager in a real scenario
gcloud run deploy $BACKEND_NAME \
    --source . \
    --region $REGION \
    --project $PROJECT_ID \
    --allow-unauthenticated \
    --set-secrets="/app/secrets/sa-key.json=sa-key:latest" \
    --set-env-vars="SA_KEY_PATH=/app/secrets/sa-key.json,OPENAI_API_KEY=$OPENAI_API_KEY,GROK_API_KEY=$GROK_API_KEY,GEMINI_API_KEY=$GEMINI_API_KEY,SUPABASE_URL=$SUPABASE_URL,SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY" \
    --quiet

# Clean up
rm Dockerfile

BACKEND_URL=$(gcloud run services describe $BACKEND_NAME --region $REGION --project=$PROJECT_ID --format='value(status.url)')
echo "🌐 Backend URL: $BACKEND_URL"

# 4. Deploy Frontend
echo "📦 Building Frontend ($FRONTEND_NAME)..."
cp Dockerfile.frontend Dockerfile

# Build the image explicitly with gcloud builds submit to handle build-args correctly
IMAGE_NAME="gcr.io/$PROJECT_ID/agent-frontend"
gcloud builds submit --tag $IMAGE_NAME \
    --build-arg="VITE_BACKEND_URL=$BACKEND_URL" \
    --build-arg="VITE_SUPABASE_URL=$SUPABASE_URL" \
    --build-arg="VITE_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY" \
    --project $PROJECT_ID \
    --quiet

echo "📦 Deploying Frontend ($FRONTEND_NAME)..."
gcloud run deploy $FRONTEND_NAME \
    --image $IMAGE_NAME \
    --region $REGION \
    --project $PROJECT_ID \
    --allow-unauthenticated \
    --quiet

# Cleanup
rm Dockerfile

FRONTEND_URL=$(gcloud run services describe $FRONTEND_NAME --region $REGION --project=$PROJECT_ID --format='value(status.url)')
echo "🌐 Frontend URL: $FRONTEND_URL"

# 5. Update Backend with Frontend URL (Circular Dependency Fix)
echo "🔄 Updating Backend with FRONTEND_URL for CORS..."
gcloud run services update $BACKEND_NAME \
    --region $REGION \
    --project $PROJECT_ID \
    --update-env-vars="FRONTEND_URL=$FRONTEND_URL"

echo "--------------------------------------------------------"
echo "✨ DEPLOYMENT SUCCESSFUL!"
echo "Backend URL:  $BACKEND_URL"
echo "Frontend URL: $FRONTEND_URL"
echo "--------------------------------------------------------"
echo "Note: Make sure your Service Account has access to your Google Calendar."
