# ASHIATO

**Every step, accounted for.** — Campus Operations, Visitor, Asset & Lab Compliance Platform (HYPERION 2026 — PS 1.2)

## Repository Structure
- `apps/web/` — React + TypeScript + Vite + Tailwind CSS + Motion web application (5 role portals)
- [Mobile app](apps/mobile/README.md) — Expo and React Native setup for Android and iOS
- `backend/` — FastAPI service with a [local health check](http://localhost:8000/health)
- `docs/` — Product specifications, architecture, design system, and decisions

## Quick Start

Run each command block from the repository root in a separate PowerShell window. Install the web dependencies in the Web App step before running the quality checks.

### Web App
```powershell
cd apps/web
npm install
npm run dev
```

### Quality Checks (Web)
```powershell
cd apps/web
npm run lint
npm run typecheck
npm test
npm run build
```

### Backend (FastAPI)
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

With the backend running, check it from a second PowerShell window. The command should print `ok`.

```powershell
(Invoke-RestMethod http://localhost:8000/health).status
```

[Documentation](docs/README.md)
