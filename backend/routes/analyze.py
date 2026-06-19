"""
POST /api/analyze
Core analysis endpoint — emotion detection, patterns, burnout, AI reflection.
"""

from fastapi import APIRouter, Request, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional
from services.ai_service import AIService
from middleware.auth import get_current_user

router = APIRouter()


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=5000)
    save_entry: bool = True
    user_name: Optional[str] = None


class EmotionOut(BaseModel):
    label: str
    score: float


class AnalyzeResponse(BaseModel):
    emotions: list[EmotionOut]
    dominant_emotion: str
    cognitive_patterns: list[str]
    burnout_risk: float
    burnout_level: str
    emotional_weather: dict
    sentiment_score: float
    ai_reflection: str
    entry_id: Optional[str] = None


@router.post("/", response_model=AnalyzeResponse)
async def analyze_entry(
    body: AnalyzeRequest,
    request: Request,
    current_user: dict = Depends(get_current_user),
):
    nlp = request.app.state.nlp

    result = nlp.analyze(body.text)

    ai_service = AIService()
    reflection = ai_service.generate_reflection(
        journal_text=body.text,
        dominant_emotion=result.dominant_emotion,
        cognitive_patterns=result.cognitive_patterns,
        burnout_risk=result.burnout_risk,
        user_name=body.user_name or current_user.get("name"),
    )

    entry_id = None
    if body.save_entry:
        from database import db
        from datetime import datetime, timezone
        doc = {
            "user_id": current_user["id"],
            "text": body.text,
            "emotions": [{"label": e.label, "score": e.score} for e in result.emotions],
            "dominant_emotion": result.dominant_emotion,
            "cognitive_patterns": result.cognitive_patterns,
            "burnout_risk": result.burnout_risk,
            "sentiment_score": result.sentiment_score,
            "ai_reflection": reflection,
            "created_at": datetime.now(timezone.utc),
        }
        inserted = await db.entries.insert_one(doc)
        entry_id = str(inserted.inserted_id)

    return AnalyzeResponse(
        emotions=[EmotionOut(label=e.label, score=e.score) for e in result.emotions],
        dominant_emotion=result.dominant_emotion,
        cognitive_patterns=result.cognitive_patterns,
        burnout_risk=result.burnout_risk,
        burnout_level=result.burnout_level,
        emotional_weather=result.emotional_weather,
        sentiment_score=result.sentiment_score,
        ai_reflection=reflection,
        entry_id=entry_id,
    )
