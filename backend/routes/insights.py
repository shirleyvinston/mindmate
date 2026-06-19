"""
GET /api/insights/{user_id}
Weekly stats, emotion trends, top patterns, burnout trajectory.
"""

from fastapi import APIRouter, Depends, HTTPException
from database import db
from middleware.auth import get_current_user
from services.ai_service import AIService
from datetime import datetime, timedelta, timezone
from collections import Counter

router = APIRouter()


@router.get("/{user_id}")
async def get_insights(user_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["id"] != user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    now = datetime.now(timezone.utc)
    week_start = now - timedelta(days=7)

    entries = await db.entries.find(
        {"user_id": user_id, "created_at": {"$gte": week_start}},
        {"emotions": 1, "dominant_emotion": 1, "sentiment_score": 1,
         "burnout_risk": 1, "cognitive_patterns": 1, "created_at": 1}
    ).to_list(length=100)

    if not entries:
        return {
            "entry_count": 0,
            "avg_sentiment": None,
            "avg_burnout_risk": None,
            "top_emotions": [],
            "pattern_summary": {},
            "daily_sentiment": [],
            "weekly_ai_insight": "No entries this week — start journaling to unlock insights!",
        }

    # Daily sentiment trend (for chart)
    daily: dict[str, list] = {}
    for e in entries:
        day = e["created_at"].strftime("%a")
        daily.setdefault(day, []).append(e.get("sentiment_score", 0))
    daily_sentiment = [
        {"day": d, "avg_sentiment": round(sum(v) / len(v), 3)}
        for d, v in daily.items()
    ]

    # Aggregates
    avg_sentiment = round(sum(e.get("sentiment_score", 0) for e in entries) / len(entries), 3)
    avg_burnout   = round(sum(e.get("burnout_risk", 0) for e in entries) / len(entries), 3)

    # Top emotions
    emotion_counts: Counter = Counter()
    for e in entries:
        emotion_counts[e.get("dominant_emotion", "neutral")] += 1
    top_emotions = [em for em, _ in emotion_counts.most_common(3)]

    # Pattern frequency
    pattern_counts: Counter = Counter()
    for e in entries:
        for p in e.get("cognitive_patterns", []):
            pattern_counts[p] += 1
    pattern_summary = dict(pattern_counts.most_common(5))

    # Burnout trend direction
    if len(entries) >= 2:
        first_half  = entries[:len(entries)//2]
        second_half = entries[len(entries)//2:]
        avg_first  = sum(e.get("burnout_risk", 0) for e in first_half)  / len(first_half)
        avg_second = sum(e.get("burnout_risk", 0) for e in second_half) / len(second_half)
        burnout_trend = "increasing" if avg_second > avg_first + 0.05 else \
                        "decreasing" if avg_second < avg_first - 0.05 else "stable"
    else:
        burnout_trend = "stable"

    # Weekly AI insight
    ai = AIService()
    weekly_insight = ai.generate_weekly_insight(
        pattern_summary=pattern_summary,
        avg_sentiment=avg_sentiment,
        top_emotions=top_emotions,
        burnout_trend=burnout_trend,
    )

    return {
        "entry_count": len(entries),
        "avg_sentiment": avg_sentiment,
        "avg_burnout_risk": avg_burnout,
        "burnout_trend": burnout_trend,
        "top_emotions": top_emotions,
        "pattern_summary": pattern_summary,
        "daily_sentiment": daily_sentiment,
        "weekly_ai_insight": weekly_insight,
        "positive_entry_pct": round(
            sum(1 for e in entries if e.get("sentiment_score", 0) > 0.1) / len(entries) * 100
        ),
    }
