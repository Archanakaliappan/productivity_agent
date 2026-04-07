#!/bin/bash
# deploy.sh - Cloud Run Deployment Script
set -e

# --- CONFIGURATION ---
PROJECT_ID="productivity-assistant-492209"
REGION="us-central1"
BACKEND_NAME="agent-backend"
FRONTEND_NAME="agent-frontend"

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
    echo "✅ Secret 'sa-key' already exists."
fi

# 3. Deploy Backend
echo "📦 Deploying Backend ($BACKEND_NAME)..."
# Using placeholders for keys - these should be set via environment or secret manager in a real scenario
gcloud run deploy $BACKEND_NAME \
    --source . \
    --dockerfile Dockerfile.backend \
    --region $REGION \
    --project $PROJECT_ID \
    --allow-unauthenticated \
    --set-secrets="/app/secrets/sa-key.json=sa-key:latest" \
    --set-env-vars="GEMINI_API_KEY=AIzaSyAxRK0u9k10i3UGoEtdni3_PRRAWdA230g,SUPABASE_URL=https://gfdqlowczglkcbugynky.supabase.co,SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdmZHFsb3djemdsa2NidWd5bmt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxODUzNzIsImV4cCI6MjA5MDc2MTM3Mn0.w8Tq-5mGSdCkTX0J2oYR6oaZm7KuEti8mxn4Us3U7T0"

BACKEND_URL=$(gcloud run services describe $BACKEND_NAME --region $REGION --project=$PROJECT_ID --format='value(status.url)')
echo "🌐 Backend URL: $BACKEND_URL"

# 4. Deploy Frontend
echo "📦 Deploying Frontend ($FRONTEND_NAME)..."
gcloud run deploy $FRONTEND_NAME \
    --source . \
    --dockerfile Dockerfile.frontend \
    --region $REGION \
    --project $PROJECT_ID \
    --allow-unauthenticated \
    --set-build-env-vars="VITE_BACKEND_URL=$BACKEND_URL"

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
