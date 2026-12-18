# OWI Backend (FastAPI)

## Setup

```powershell
cd Backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
```

## Run

Use a free port if `8000` is already in use (do not stop other dev servers):

```powershell
.\.venv\Scripts\uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

- API docs: `http://127.0.0.1:8001/docs`
- Health: `GET /api/health`

SQLite database: `Backend/owi.db` (seeded with 22 demo applicants on first start).