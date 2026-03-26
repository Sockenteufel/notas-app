import json
import shutil
import threading
from pathlib import Path
from datetime import datetime, timezone

from models.note import Note

DATA_FILE = Path(__file__).parent.parent / "data" / "notes.json"
_lock = threading.Lock()


def _ensure_file():
    if not DATA_FILE.exists():
        DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
        DATA_FILE.write_text(json.dumps({"notes": []}, indent=2), encoding="utf-8")


def _read() -> dict:
    _ensure_file()
    with _lock:
        return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def _write(data: dict):
    _ensure_file()
    with _lock:
        if DATA_FILE.exists():
            shutil.copy(DATA_FILE, DATA_FILE.with_suffix(".bak"))
        DATA_FILE.write_text(
            json.dumps(data, indent=2, default=str, ensure_ascii=False),
            encoding="utf-8",
        )


def get_all_notes() -> list[Note]:
    data = _read()
    notes = [Note(**n) for n in data["notes"]]
    pinned = sorted(
        [n for n in notes if n.pinned],
        key=lambda x: x.updated_at,
        reverse=True,
    )
    unpinned = sorted(
        [n for n in notes if not n.pinned],
        key=lambda x: x.updated_at,
        reverse=True,
    )
    return pinned + unpinned


def get_note_by_id(note_id: str) -> Note | None:
    data = _read()
    for n in data["notes"]:
        if n["id"] == note_id:
            return Note(**n)
    return None


def save_note(note: Note):
    data = _read()
    data["notes"].append(note.model_dump(mode="json"))
    _write(data)


def update_note(note_id: str, updates: dict) -> Note | None:
    data = _read()
    for i, n in enumerate(data["notes"]):
        if n["id"] == note_id:
            n.update(updates)
            data["notes"][i] = n
            _write(data)
            return Note(**n)
    return None


def delete_note(note_id: str) -> bool:
    data = _read()
    original_len = len(data["notes"])
    data["notes"] = [n for n in data["notes"] if n["id"] != note_id]
    if len(data["notes"]) < original_len:
        _write(data)
        return True
    return False
