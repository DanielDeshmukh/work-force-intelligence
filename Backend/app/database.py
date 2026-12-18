import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path

from app.config import settings


def _db_path() -> Path:
    return Path(__file__).resolve().parent.parent / settings.database_path


@contextmanager
def get_db():
    conn = sqlite3.connect(_db_path())
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS hr_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS trades (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS applicants (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                trade TEXT NOT NULL,
                experience TEXT DEFAULT '',
                geo TEXT DEFAULT 'Not required',
                progress INTEGER DEFAULT 0,
                trade_match INTEGER DEFAULT 0,
                face_match INTEGER DEFAULT 0,
                aadhaar_status TEXT DEFAULT 'Pending',
                pan_status TEXT DEFAULT 'Pending',
                updated_label TEXT DEFAULT '',
                hash TEXT UNIQUE,
                pass TEXT NOT NULL,
                phone TEXT DEFAULT '',
                city TEXT DEFAULT '',
                state TEXT DEFAULT '',
                absent INTEGER DEFAULT 0,
                extra_json TEXT DEFAULT '{}'
            );
            CREATE TABLE IF NOT EXISTS screening_drafts (
                applicant_hash TEXT PRIMARY KEY,
                payload_json TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS screening_submissions (
                applicant_id TEXT PRIMARY KEY,
                submitted_json TEXT NOT NULL,
                submitted_at TEXT NOT NULL
            );
            """
        )


def row_json(row: sqlite3.Row | None, default=None):
    if row is None:
        return default
    return dict(row)


def dumps(obj) -> str:
    return json.dumps(obj, ensure_ascii=False)


def loads(s: str, default=None):
    if not s:
        return default
    try:
        return json.loads(s)
    except json.JSONDecodeError:
        return default