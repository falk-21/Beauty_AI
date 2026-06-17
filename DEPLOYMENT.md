# Deploying to Google Cloud Run (Google AI Studio Production Tier)

Google AI Studio uses **Google Cloud Run** behind the scenes to deploy and run full-stack applications. Since this project consists of a decoupled frontend (Next.js) and backend (FastAPI), we deploy them as two microservices on Cloud Run.

This guide walks you through deploying both services and configuring them to run with the Gemini API.

---

## Prerequisites

1. A Google Cloud Platform (GCP) account.
2. The Google Cloud CLI (`gcloud`) installed locally. If you do not have it, you can install it from [Google Cloud SDK](https://cloud.google.com/sdk/docs/install).
3. A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/).

---

## Setup Google Cloud CLI

Initialize your project configuration:

```bash
# Login to your Google account
gcloud auth login

# Set your target project ID
gcloud config set project YOUR_PROJECT_ID
```

---

## Step 1: Deploy the FastAPI Backend

We will deploy the backend first because the frontend needs the backend's URL to communicate with it.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Deploy the backend service using Cloud Run. This automatically builds the container in the cloud using Cloud Build (configured by the `Dockerfile` at the root of `backend/`) and deploys it:
   ```bash
   gcloud run deploy beauty-ai-backend \
     --source . \
     --port 8000 \
     --allow-unauthenticated \
     --set-env-vars="GEMINI_API_KEY=YOUR_GEMINI_API_KEY" \
     --region us-central1
   ```
   *(Replace `YOUR_GEMINI_API_KEY` with your actual API key from Google AI Studio).*

3. Once the deployment finishes, Cloud Run will print the service URL (e.g. `https://beauty-ai-backend-xxxxx-uc.a.run.app`). **Copy this URL** as you will need it for the frontend config.

---

## Step 2: Deploy the Next.js Frontend

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```

2. Deploy the frontend service. We pass the backend URL using the `NEXT_PUBLIC_API_URL` environment variable so Next.js knows where to direct API requests:
   ```bash
   gcloud run deploy beauty-ai-frontend \
     --source . \
     --port 3000 \
     --allow-unauthenticated \
     --set-env-vars="NEXT_PUBLIC_API_URL=https://beauty-ai-backend-xxxxx-uc.a.run.app" \
     --region us-central1
   ```
   *(Replace the URL with your backend service URL from Step 1).*

3. Once finished, Cloud Run will print the frontend URL (e.g. `https://beauty-ai-frontend-xxxxx-uc.a.run.app`). Open this URL in your browser to run the application!

---

## Database Configurations for Production

By default, the backend falls back to local SQLite (`sqlite:///./beauty_ai.db`). In Cloud Run:
* Cloud Run containers are **stateless and ephemeral**.
* If the service scales down to zero or restarts, the local SQLite database resets and any registered users or feedback will be lost.

### Production Solution: Google Cloud SQL (PostgreSQL)

For a persistent production deployment, set up a Google Cloud SQL PostgreSQL database:

1. Create a PostgreSQL instance in Google Cloud Console.
2. Link the database to the backend service.
3. Update the backend environment variables with the database connection URL:
   ```bash
   gcloud run services update beauty-ai-backend \
     --set-env-vars="DATABASE_URL=postgresql://user:password@/beauty_ai?host=/cloudsql/YOUR_PROJECT_ID:region:instance-name"
   ```
   When `DATABASE_URL` is set, the application automatically migrates and runs on PostgreSQL instead of SQLite.
