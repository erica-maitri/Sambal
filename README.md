# संबल (Sambal) — Climate & Disaster Resilience

**Theme 2: Climate & Disaster Resilience — Early-warning, flood/heat alerts, and community response systems using open data.**

**संबल (Sambal)** means *strength and resilience in crisis*. It is a mobile-first **Neighbourhood Action Intelligence** web app that turns open climate/weather data into clear, bilingual (**English / हिंदी**) emergency decisions and community response for one Delhi neighbourhood at a time.

## Core Capabilities
- **Early-Warning Decision Helper:** Fuses Heat, Air Quality (AQI), and Flood/Waterlogging risk into plain-language summaries and immediate *"What To Do Right Now"* actions—plus built-in voice readout (`Listen`) and a 160-character SMS alert preview.
- **Honest Incomplete-Data Handling:** Explicitly tags live feeds (`Live Open Feeds`, `Partial Feeds`, `Baseline Estimate`, or `Demo Scenario Mode`) so citizens are never misled when upstream sensors drop.
- **Community Response Map:** Interactive 2D Leaflet map with neighbourhood risk zones and citizen ground-report pins (`Waterlogging`, `Blocked Road`, `Need Water / Shade`, `Fallen Tree`, `Heavy Smoke`), always labeled `UNVERIFIED` until checked.
- **Playbook & Grounded Assistant:** Before/During/After emergency checklists, care steps for children/elderly/outdoor workers, and a threshold-grounded Q&A helper.
- **Verified Delhi Resources:** One-tap `tel:` emergency helplines (`112`, `1077` DDMA, `1800-11-0093` Flood Control, `108`, `1916`, `155305`, `1078`) and official portals (`SACHET`, `IMD Mausam`, `FloodWatch`).

## Architecture
- **Backend (`backend/`):** Python + FastAPI
  - `main.py` — REST API (`/api/neighbourhoods`, `/api/neighbourhood/{id}/status`, `/api/alerts/{id}/playbook`, `/api/assistant/ask`, `/api/reports`, `/api/resources/{id}`)
  - `risk_engine.py` — Parallel async fetcher for Open-Meteo Weather, Air Quality (CAMS), and GloFAS Flood APIs, transparent threshold scoring, bilingual guidance, and scenario simulation (`live`, `heatwave`, `monsoon_flood`, `severe_smog`)
  - `neighbourhoods.json` — Pilot Delhi areas (`ito`, `anand-vihar`, `dwarka`, `rohini`, `okhla`)
  - `helplines.json` — Verified official Delhi emergency numbers and portals
- **Frontend (`frontend/`):** React + Vite + Leaflet + Chart.js (collapsed on-demand 12h trend charts)

## Quick Start

### 1. Run the Backend
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

### 2. Run the Frontend
```powershell
cd frontend
npm run dev
```
Open `http://localhost:5173`.
