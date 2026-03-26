from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime, timezone

from models.note import Note, NoteCreate, NoteUpdate
from services import storage
from routers.auth import require_auth

router = APIRouter(prefix="/api/notes", tags=["notes"], dependencies=[Depends(require_auth)])


@router.get("/", response_model=list[Note])
def list_notes():
    return storage.get_all_notes()


@router.post("/", response_model=Note, status_code=201)
def create_note(body: NoteCreate):
    note = Note(**body.model_dump())
    storage.save_note(note)
    return note


@router.get("/{note_id}", response_model=Note)
def get_note(note_id: str):
    note = storage.get_note_by_id(note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


@router.put("/{note_id}", response_model=Note)
def update_note(note_id: str, body: NoteUpdate):
    updates = body.model_dump(exclude_none=True)
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    note = storage.update_note(note_id, updates)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


@router.delete("/{note_id}")
def delete_note(note_id: str):
    if not storage.delete_note(note_id):
        raise HTTPException(status_code=404, detail="Note not found")
    return {"ok": True}


@router.patch("/{note_id}/pin", response_model=Note)
def toggle_pin(note_id: str):
    note = storage.get_note_by_id(note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    updated = storage.update_note(
        note_id,
        {
            "pinned": not note.pinned,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return updated
