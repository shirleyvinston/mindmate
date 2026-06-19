"""
MongoDB connection using Motor (async driver).
"""

import os
from motor.motor_asyncio import AsyncIOMotorClient

_client: AsyncIOMotorClient | None = None
db = None


async def connect_db():
    global _client, db
    uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    _client = AsyncIOMotorClient(uri)
    db = _client["mindmate"]
    # Create indexes
    await db.entries.create_index([("user_id", 1), ("created_at", -1)])
    await db.users.create_index("email", unique=True)
    print("✅ Connected to MongoDB")


async def close_db():
    global _client
    if _client:
        _client.close()
        print("🔌 MongoDB connection closed")
