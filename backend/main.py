"""
MindMate Backend — FastAPI
Emotion Intelligence Journal API
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from contextlib import asynccontextmanager
import uvicorn

from routes.entries import router as entries_router
from routes.analyze import router as analyze_router
from routes.heatmap import router as heatmap_router
from routes.insights import router as insights_router
from routes.auth import router as auth_router
from services.nlp_service import NLPService
from database import connect_db, close_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load NLP model on startup, clean up on shutdown."""
    print("🧠 Loading emotion detection model...")
    app.state.nlp = NLPService()
    await app.state.nlp.load_model()
    print("✅ Model loaded. MindMate API ready.")
    await connect_db()
    yield
    await close_db()
    print("👋 Shutting down MindMate API.")


app = FastAPI(
    title="MindMate API",
    description="AI-powered emotion intelligence journaling backend",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://mindmate.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router,     prefix="/api/auth",     tags=["auth"])
app.include_router(entries_router,  prefix="/api/entries",  tags=["entries"])
app.include_router(analyze_router,  prefix="/api/analyze",  tags=["analyze"])
app.include_router(heatmap_router,  prefix="/api/heatmap",  tags=["heatmap"])
app.include_router(insights_router, prefix="/api/insights", tags=["insights"])


@app.get("/")
async def root():
    return {"message": "MindMate API v2.0", "status": "healthy"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
