"""
POST /api/auth/register
POST /api/auth/login
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
import bcrypt
from database import db
from middleware.auth import create_token
from bson import ObjectId

router = APIRouter()


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


@router.post("/register")
async def register(body: RegisterRequest):
    existing = await db.users.find_one({"email": body.email})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    hashed = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()
    result = await db.users.insert_one({
        "name": body.name,
        "email": body.email,
        "password_hash": hashed,
    })
    token = create_token(str(result.inserted_id), body.name, body.email)
    return {"token": token, "user": {"name": body.name, "email": body.email}}


@router.post("/login")
async def login(body: LoginRequest):
    user = await db.users.find_one({"email": body.email})
    if not user or not bcrypt.checkpw(body.password.encode(), user["password_hash"].encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_token(str(user["_id"]), user["name"], user["email"])
    return {"token": token, "user": {"name": user["name"], "email": user["email"]}}
