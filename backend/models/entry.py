"""
Pydantic models for journal entry documents.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class EmotionScore(BaseModel):
    label: str
    score: float


class JournalEntry(BaseModel):
    user_id: str
    text: str
    emotions: list[EmotionScore]
    dominant_emotion: str
    cognitive_patterns: list[str]
    burnout_risk: float
    sentiment_score: float
    ai_reflection: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class User(BaseModel):
    name: str
    email: str
    password_hash: str
