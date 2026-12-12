# संबल (Sambal) — Climate & Disaster Resilience

**Theme 2: Climate & Disaster Resilience — Early-warning, flood/heat alerts, and community response systems using open data.**

**संबल (Sambal)** means *strength and support in crisis*. Instead of another weather dashboard full of raw numbers, Sambal is a **mobile-first Neighbourhood Decision Helper** for a stressed citizen on a phone—answering:

> **"What is happening in my neighbourhood right now, how dangerous is it, and what should I do next?"**

---

## System & Decision Flowchart

```mermaid
flowchart TD
    A["Open Data APIs (Zero-Key)"] --> B["Open-Meteo Weather (Temp, Feels-Like, Rain)"]
    A --> C["Open-Meteo Air Quality (CAMS PM2.5, US AQI, UV)"]
    A --> D["Open-Meteo GloFAS Flood (River Discharge)"]

    B & C & D --> E["FastAPI Risk Engine (backend/risk_engine.py)"]
    F["Local Delhi Reference (neighbourhoods.json)"] --> E
    E -->|"Missing Feed?"| G["Honest Tag: Partial / Baseline Estimate"]
    E -->|"All Live?"| H["Tag: Live Open Feeds"]

    E --> I["Transparent Threshold Fusion (Heat + AQI + Flood)"]
    I --> J["Plain-Language Bilingual Guidance (EN / HI)"]

    J --> K["Home: Risk Banner, Top Actions, Listen TTS, WhatsApp/Copy Share"]
    J --> L["Map: 2D Leaflet Zone, Use My GPS, Incident / Request / Offer Help Pins"]
    J --> M["Alerts: Before/During/After Playbook, Grounded Q&A, 160-char SMS"]
    J --> N["Resources: One-Tap Helplines (112, 1077, 1800-11-0093) & Kit"]
```

---

## Targeted Pilot Regions (NCT of Delhi)

Sambal focuses on **one neighbourhood at a time** across 5 distinct Delhi risk profiles (and expands to any Indian city by adding coordinates to [`backend/neighbourhoods.json`](backend/neighbourhoods.json)):

| ID | Neighbourhood | District | Coordinates | Drainage Sensitivity | Primary Climate & Hazard Focus |
|---|---|---|---|---|---|
| `ito` | **ITO** | Central Delhi | `28.6353, 77.2250` | High | Commuter junction near Yamuna floodplains; underpass waterlogging & heat island |
| `anand-vihar` | **Anand Vihar** | Shahdara / East Delhi | `28.6518, 77.3066` | Medium | ISBT & industrial corridor; frequent severe PM2.5 / PM10 spikes |
| `dwarka` | **Dwarka** | South West Delhi | `28.5902, 77.0500` | Medium | Large residential sub-city; intense afternoon radiant heat & localized ponding |
| `rohini` | **Rohini** | North West Delhi | `28.7432, 77.0678` | Medium | High-density family & school area; elderly, children & outdoor worker heat stress |
| `okhla` | **Okhla** | South East Delhi | `28.5246, 77.2793` | High | Industrial estate & Yamuna barrage corridor; monsoon flooding + air pollution |

---

## Data Sources, Transparency & Threshold Logic (No Fake AI Claims)

Sambal deliberately **does not claim ML disaster prediction** where transparent, verifiable threshold logic is safer and more reliable for emergency guidance:

1. **Live Open Data Feeds (Verified Working):**
   - **Weather & Rain:** `https://api.open-meteo.com/v1/forecast` (`temperature_2m`, `apparent_temperature`, `precipitation`)
   - **Air Quality (CAMS):** `https://air-quality-api.open-meteo.com/v1/air-quality` (`pm2_5`, `pm10`, `us_aqi`, `uv_index`)
   - **Flood / River Flow (GloFAS):** `https://flood-api.open-meteo.com/v1/flood` (`daily=river_discharge`)
2. **Incomplete-Data Honesty:** If an upstream API fails or times out, Sambal falls back to the area baseline in `neighbourhoods.json` and visibly tags the UI as `Partial Feeds` or `Baseline Estimate`.
3. **Demo Scenario Mode:** Includes `Live Mode`, `Demo: Heatwave`, `Demo: Flood`, and `Demo: Smog` in the header so judges can test all emergency thresholds even on mild weather days.
4. **Community Response Safety:** Citizen pins on the Map (`Hazard Incident`, `Request Help`, `Offer Help`) always default to **`UNVERIFIED`** until checked, so crowd reports never masquerade as official disaster declarations.
5. **Verified Official Helplines (`backend/helplines.json`):** `112` (Emergency), `1077` (DDMA 24x7), `1800-11-0093` (Delhi Flood Control), `108` / `102` (Ambulance), `1916` (Delhi Jal Board), `155305` (MCD), `1078` (NDMA), plus links to **NDMA SACHET**, **IMD Mausam**, and **CWC FloodWatch**.

---

## Core Screens & Features

- **Home (`frontend/src/pages/HomePage.jsx`):** Color-coded risk banner (`Low` / `Moderate` / `High` / `Severe`), **Listen** audio readout (Web Speech API in EN/HI), **Copy** & **WhatsApp Share** alert buttons, *"What To Do Right Now"* cards, and collapsed hazard pills that reveal 12h Chart.js trends on tap.
- **Map (`frontend/src/pages/MapPage.jsx`):** Uncluttered 2D Leaflet risk zone map, **Use My GPS** nearest-zone matcher (`/api/neighbourhoods/nearest`), and 2-tap **Incident / Request Help / Offer Help** reporting.
- **Alerts (`frontend/src/pages/AlertsPage.jsx`):** Interactive **Before / During / After** checklist, **Children / Elderly / Outdoor Workers** guidance, threshold-grounded bilingual Q&A helper, and a 160-char SMS alert preview.
- **Resources (`frontend/src/pages/ResourcesPage.jsx`):** One-tap `tel:` emergency helplines, persistent emergency grab-bag checklist (`localStorage`), and official government portals.

---

## Quick Start

### 1. Run the Backend (FastAPI on port `8000`)
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

### 2. Run the Frontend (React + Vite on port `5173`)
```powershell
cd frontend
npm run dev
```
Open `http://localhost:5173`.

### 3. Run Backend Tests
```powershell
cd backend
.\.venv\Scripts\python.exe test_api.py
```
