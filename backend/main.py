from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.routers import auth, analysis

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Beauty AI Platform API",
    description="Backend API for AI-Powered Beauty Recommendation Application",
    version="1.0.0"
)

# Configure CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(analysis.router, prefix="/api/v1/analysis", tags=["analysis"])


@app.get("/")
def read_root():
    return {"message": "Welcome to Beauty AI Platform API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

