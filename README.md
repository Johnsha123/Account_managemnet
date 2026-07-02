# Kodaikanal Travelogue Payment Manager

A full-stack payment manager for the Kodaikanal Travelogue team. The app uses a FastAPI backend with JWT authentication, SQLite persistence, and a React + Tailwind CSS frontend.

## Project structure

```text
backend/    FastAPI API, SQLite database models, JWT authentication
frontend/   React, Vite, Tailwind CSS client app
```

## Backend setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000` by default.

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` by default and proxies API calls to the backend configured by `VITE_API_URL`.

## Authentication flow

1. Register a user with `/auth/register`.
2. Log in with `/auth/login` to receive a JWT access token.
3. Use the token for `/payments` endpoints.
