# Starter Full-Stack Codebase (React + Vite + Tailwind + Django + DRF + PostgreSQL)

Monorepo containing:
- Backend: Django + DRF, PostgreSQL, CORS enabled, env-based config
- Frontend: React + Vite + Tailwind, React Router, simple Items CRUD UI
- Docker-friendly: docker-compose for PostgreSQL

Project structure:
myapp/
├── backend/
│   ├── core/          # Django project
│   ├── api/           # App with models/views/serializers
│   ├── ml_models/     # Directory for model artifacts
│   ├── media/         # Directory for uploaded files
│   │   └── uploads/
│   ├── requirements.txt
│   ├── manage.py
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── Items.jsx
│       │   ├── Upload.jsx
│       │   ├── Results.jsx
│       │   ├── History.jsx
│       │   └── Training.jsx
│       ├── components/
│       │   └── ItemForm.jsx
│       └── api.js
└── docker-compose.yml

## Prerequisites
- Python 3.11+
- Node.js 18+ and npm
- PostgreSQL (or use docker-compose)
- (Optional) Docker + Docker Compose

## 1) Backend Setup

cd backend

1) Create and populate .env:
- Copy .env.example to .env and fill values

2) Create virtual environment (optional but recommended):
- python -m venv .venv
- source .venv/bin/activate  (Windows: .venv\\Scripts\\activate)

3) Install deps:
- pip install -r requirements.txt

4) Run migrations:
- python manage.py migrate

5) Create superuser (optional):
- python manage.py createsuperuser

6) Start server:
- python manage.py runserver

The API runs at http://localhost:8000
- Health: GET /api/health/
- Items: /api/items/ (CRUD via DRF viewset)
- Eye-AI Predict: POST /api/predict/ (multipart form: file, modality=FUNDUS|ERG|OCT, notes?)
- Eye-AI Train: POST /api/train/ (JSON: { data_dir?: string, epochs?: number })
- Eye-AI History: GET /api/history/ (recent predictions; per-user if authenticated)

## 2) Frontend Setup

cd frontend
- npm install
- npm run dev

The frontend runs at http://localhost:5173

Environment:
- Frontend uses VITE_API_BASE_URL (defaults to http://localhost:8000)

## 3) PostgreSQL via Docker (recommended for dev)

At repo root:
- docker-compose up -d

This launches a Postgres instance listening on 5432 with the env in docker-compose.yml.

Update backend/.env to use:
- DB_HOST=localhost
- DB_PORT=5432
- DB_NAME=myapp
- DB_USER=myapp
- DB_PASSWORD=devpassword

## API Notes

- CORS is enabled for http://localhost:5173 by default.
- Example endpoints:
  - GET http://localhost:8000/api/health/  -> { "status": "ok" }
  - /api/items/ -> standard DRF CRUD (list, create, retrieve, update, delete)
  - POST http://localhost:8000/api/predict/ -> Vision inference prediction
  - POST http://localhost:8000/api/train/ -> Model training
  - GET http://localhost:8000/api/history/ -> Recent predictions history

## Scripts

Common backend commands:
- python manage.py makemigrations
- python manage.py migrate
- python manage.py runserver

Common frontend commands:
- npm run dev
- npm run build
- npm run preview

## Troubleshooting

- If you see CORS errors, confirm the backend is running on 8000 and frontend on 5173, and that backend CORS_ALLOWED_ORIGINS includes http://localhost:5173.
- Ensure your DB credentials match the backend/.env and that Postgres is accessible.
- Verify that the Eye-AI endpoints are correctly configured and that the necessary directories exist for storing uploads and model artifacts.
