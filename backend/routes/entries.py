"""
GET  /api/entries        — list user's entries (paginated)
GET  /api/entries/{id}   — single entry
DELETE /api/entries/{id} — delete entry
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from database import db
from middleware.auth import get_current_user
from bson import ObjectId
from datetime import datetime, timezone

router = APIRouter()


def serialize(doc) -> dict:
    doc["id"] = str(doc.pop("_id"))
    if isinstance(doc.get("created_at"), datetime):
        doc["created_at"] = doc["created_at"].isoformat()
    return doc


@router.get("/")
async def list_entries(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
):
    skip = (page - 1) * limit
    cursor = db.entries.find(
        {"user_id": current_user["id"]},
        {"text": 1, "dominant_emotion": 1, "sentiment_score": 1,
         "burnout_risk": 1, "created_at": 1, "cognitive_patterns": 1}
    ).sort("created_at", -1).skip(skip).limit(limit)

    entries = [serialize(doc) async for doc in cursor]
    total = await db.entries.count_documents({"user_id": current_user["id"]})
    return {"entries": entries, "total": total, "page": page, "pages": -(-total // limit)}


@router.get("/{entry_id}")
async def get_entry(entry_id: str, current_user: dict = Depends(get_current_user)):
    try:
        doc = await db.entries.find_one({"_id": ObjectId(entry_id), "user_id": current_user["id"]})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid entry ID")
    if not doc:
        raise HTTPException(status_code=404, detail="Entry not found")
    return serialize(doc)


@router.delete("/{entry_id}")
async def delete_entry(entry_id: str, current_user: dict = Depends(get_current_user)):
    try:
        result = await db.entries.delete_one(
            {"_id": ObjectId(entry_id), "user_id": current_user["id"]}
        )
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid entry ID")
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entry not found")
    return {"deleted": True}
