from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, timezone
import uuid


class NoteCreate(BaseModel):
    title: str = ""
    content: str = ""
    color: str = "#ffffff"


class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    pinned: Optional[bool] = None
    color: Optional[str] = None


class Note(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str = ""
    content: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    pinned: bool = False
    color: str = "#ffffff"
