# Aura Beauty AI Platform

An advanced AI-powered beauty recommendation and analysis platform. The application uses state-of-the-art computer vision models to analyze face shape, demographics, and skin undertones, returning tailored style and makeup suggestions customized for the user. It features a reinforcement learning agent to refine recommendations based on user feedback.

---

## Key Features

- **AI Face Analyzer**: Real-time analysis of facial structure (face shape, features), skin undertone, age estimation, and dominant emotional expression.
- **Interactive Dashboard**: Modern, glassmorphic UI built with Next.js 15, Framer Motion, and Tailwind CSS.
- **Virtual Try-On**: Real-time, interactive camera visualization utilizing browser-side MediaPipe tasks.
- **Reinforcement Learning Feedback Loop**: Backend RL agent that dynamically optimizes recommendations based on user feedback rewards.
- **Zero-Config Database**: Auto-initialized SQLite database fallback for local execution without needing Docker or PostgreSQL.

---

## Project Structure

```
├── backend/          # FastAPI Python Backend
│   ├── app/
│   │   ├── core/     # Configuration & Database connection
│   │   ├── models/   # SQLAlchemy Database models
│   │   ├── routers/  # Auth & Face analysis endpoints
│   │   ├── schemas/  # Pydantic validation schemas
│   │   └── services/ # Face analyzer (MediaPipe/DeepFace) & RL agent
│   └── main.py       # FastAPI application entry point
│
├── frontend/         # Next.js 15 Web Application
│   ├── src/app/      # App router pages (dashboard, virtual try-on, upload)
│   └── public/       # Static assets
│
└── docker-compose.yml # Docker multi-container deployment
```

---

## Quick Start (Local Run)

### 1. Backend Setup
Make sure you have Python 3.11+ installed.

```bash
cd backend
# Activate your virtual environment
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
pip install pydantic-settings email-validator

# Run FastAPI server
python -m uvicorn main:app --reload --port 8000
```
*The backend server will run on `http://127.0.0.1:8000`. On startup, it will automatically create a local SQLite database (`beauty_ai.db`) in the backend folder.*

### 2. Frontend Setup
Make sure you have Node.js 18+ installed.

```bash
cd frontend
# Install dependencies
npm install

# Run Next.js dev server
npm run dev
```
*The frontend web application will run on `http://localhost:3000`.*

---

## Technologies Used

- **Frontend**: Next.js 15, React 19, Framer Motion, Lucide React, MediaPipe Tasks-Vision (Browser-side)
- **Backend**: FastAPI, SQLAlchemy, SQLite (Development fallback), Pydantic v2
- **AI / Machine Learning**: MediaPipe Face Mesh, DeepFace (Age, Emotion), OpenCV, TensorFlow
