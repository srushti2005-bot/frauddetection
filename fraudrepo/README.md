# Fortress AI Fraud Detection Platform

An AI-powered fraud detection and investigation platform for analyzing financial transactions, assessing fraud risk, and supporting fraud analysts with real-time intelligence.

## Overview

Fortress combines a React + TypeScript frontend with a FastAPI backend to provide a centralized fraud operations dashboard. The platform includes transaction monitoring, customer risk profiling, investigations, analytics, reporting, threat intelligence, geospatial intelligence, and an AI copilot.

## Key Features

- Real-time transaction monitoring
- Fraud-risk scoring and alert management
- Customer risk profiling
- Investigation workbench
- Machine-learning analytics dashboard
- Fraud forecasting
- Network and transaction relationship analysis
- Geospatial risk intelligence
- Threat intelligence
- AI copilot for fraud investigation queries
- Reporting and audit workflows
- Role-based authentication and access control
- WebSocket-based monitoring channel

## Tech Stack

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Recharts
- Axios
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite for local development
- JWT authentication
- WebSockets
- Pytest

## Project Structure

```text
.
├── src/
│   ├── components/        # Fraud operations and dashboard modules
│   ├── services/          # API client and frontend services
│   ├── types/             # TypeScript types
│   ├── App.tsx
│   └── main.tsx
├── backend/
│   ├── app/               # API, authentication, database and domain modules
│   ├── tests/             # Backend API tests
│   ├── main.py            # FastAPI application entry point
│   └── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── render.yaml
└── vercel.json
```

## Running Locally

### Frontend

```bash
npm install
npm run dev
```

### Backend

Create a Python virtual environment and install dependencies:

```bash
cd backend
python -m venv .venv
# Windows
.venv\\Scripts\\activate
# macOS/Linux
source .venv/bin/activate
pip install -r requirements.txt
cd ..
uvicorn backend.main:app --reload
```

The frontend and backend configuration may be adjusted through environment variables for deployment.

## Testing

```bash
cd backend
pytest
```

## Security Note

Local databases, environment files, generated build artifacts, virtual environments, and secrets are intentionally excluded from version control. Configure production secrets through environment variables or your deployment platform's secret manager.

## Author

Srushti — AI/ML and software engineering project portfolio.
