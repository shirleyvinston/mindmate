"""
GET /api/heatmap/{user_id}
Returns 5 weeks of daily mood data for the emotion heatmap calendar.
"""

from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timedelta, timezone
from database import db
from middleware.auth import get_current_user

router = APIRouter()


@router.get("/{user_id}")
async def get_heatmap(user_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["id"] != user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    today = datetime.now(timezone.utc).date()
    start = today - timedelta(days=34)  # 5 weeks

    pipeline = [
        {"$match": {
            "user_id": user_id,
            "created_at": {"$gte": datetime.combine(start, datetime.min.time()).replace(tzinfo=timezone.utc)},
        }},
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at"}},
            "avg_sentiment": {"$avg": "$sentiment_score"},
            "dominant_emotions": {"$push": "$dominant_emotion"},
            "entry_count": {"$sum": 1},
        }},
        {"$sort": {"_id": 1}},
    ]

    raw = await db.entries.aggregate(pipeline).to_list(length=35)
    by_date = {r["_id"]: r for r in raw}

    cells = []
    for i in range(35):
        date = start + timedelta(days=i)
        date_str = date.isoformat()
        if date_str in by_date:
            r = by_date[date_str]
            s = r["avg_sentiment"]
            mood = "great" if s > 0.4 else "good" if s > 0.1 else "mixed" if s > -0.2 else "low"
        else:
            mood = None

        cells.append({
            "date": date_str,
            "mood": mood,
            "has_entry": date_str in by_date,
            "entry_count": by_date[date_str]["entry_count"] if date_str in by_date else 0,
        })

    return {"cells": cells, "start_date": str(start), "end_date": str(today)}
