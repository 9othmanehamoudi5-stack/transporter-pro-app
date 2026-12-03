"""Feedback collector for Transporter-Pro.

Receives user feedback from the public feedback widget / page and stores it
in MongoDB. No analytics, no cookies, no third-party service involved.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from core.db import db

router = APIRouter(prefix="/api/feedback", tags=["feedback"])


class FeedbackIn(BaseModel):
    name: str = Field(default="", max_length=200)
    email: str = Field(default="", max_length=320)
    message: str = Field(default="", max_length=5000)
    page: str = Field(default="", max_length=2048)


@router.post("")
async def create_feedback(payload: FeedbackIn, request: Request):
    document = {
        "id": str(uuid.uuid4()),
        "name": payload.name,
        "email": payload.email,
        "message": payload.message,
        "page": payload.page,
        "ip": request.client.host if request.client else None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await db.feedback.insert_one(document)
    return {"ok": True, "id": result.inserted_id}
