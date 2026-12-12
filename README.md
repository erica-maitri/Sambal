# संबल (Sambal) — Neighbourhood Climate & Disaster Resilience

> **Hackathon Theme 2:** *Climate & Disaster Resilience — Early-warning, flood/heat alerts, and community response systems using open data.*

**संबल (Sambal)** means *strength and support in crisis*. Instead of another weather dashboard overflowing with raw numbers, Sambal is a **responsive Neighbourhood Action Helper** for citizens on mobile or desktop—answering one critical question before disaster strikes:

> **"What is happening in my neighbourhood right now, how dangerous is it, and what should I do next?"**

---

## Why Sambal? (From Warning to Action)

India already has strong official alert systems (NDMA **SACHET**, **IMD Mausam**, **CWC FloodWatch**), yet communities still face last-mile gaps:
- Alerts spread across separate apps for weather, AQI, and river flood watch.
- Technical numbers (`AQI 262`, `Apparent Temp 44°C`, `38 mm/hr`) rarely translate into immediate everyday steps.
- Low-income, elderly, children, and outdoor workers need plain-language bilingual (**English + हिन्दी**) actions, 160-character low-bandwidth SMS fallback, and ground-level community mutual aid.

Sambal bridges **authoritative open hazard feeds** with **plain-language action plans** and **clearly labelled community ground pins**.

---

## System & User Journey Flowchart

```mermaid
flowchart TD
    U["Citizen / Volunteer Opens App"] --> A["Step 1: AuthView (Login, Register, or Emergency Guest)"]
    A --> S["Step 2: SplashView (Select Delhi Pilot Zone & Language EN/HI)"]
    S --> W["Step 3: Sambal Workspace (Desktop 3-Pane / Mobile 5-Tab Bar)"]

    O1["Open-Meteo Weather (Temp, Heat Index, Rain)"] --> RE["FastAPI Risk Engine (backend/risk_engine.py)"]
    O2["Open-Meteo CAMS Air Quality (PM2.5, PM10, US AQI, UV)"] --> RE
    O3["Open-Meteo GloFAS Flood (River Discharge)"] --> RE
    NB["Local Reference (backend/neighbourhoods.json)"] --> RE

    RE -->|"Feeds Live"| TAG1["Tag: Live Open Feeds"]
    RE -->|"Feed Timeout"| TAG2["Honest Tag: Partial Feeds / Baseline Estimate"]
    RE --> FUSE["Transparent Threshold Rules (Heat + AQI + Flood)"]
    FUSE --> W

    W --> P1["Overview: Risk Banner, 12h Interactive Charts, TTS Listen, WhatsApp Share"]
    W --> P2["Live Map: 2D Street/Satellite Leaflet, GPS Match, 41 New Delhi Pins + Mutual Aid"]
    W --> P3["Playbook: Safety Story Track, 4-Step Interactive Flow, 160-Char SMS Studio"]
    W --> P4["Sambal Agent: Threshold-Grounded Bilingual Q&A + 6-Step Guided Tour"]
    W --> P5["Data Flow: Interactive Citizen Situation Branches (Commute / Family / SOS)"]
    W --> P6["Help & Kit: One-Tap 112 / 1077 / 108 Helplines & Persistent Grab-Bag Kit"]
```

---

## Key Features & Screens

| Screen | What It Does | File |
|---|---|---|
| **Login & Register** | Account registration with Home Delhi Zone & Role (`Citizen`, `Volunteer`, `Ward Responder`), PBKDF2-SHA256 auth, seeded demo sign-in (`citizen@sambal.in` / `sambal123`), and 1-tap **Guest Emergency Access** before Splash | [`AuthView.jsx`](frontend/src/pages/AuthView.jsx) |
| **Splash Screen** | Bilingual intro (`EN / हिं`), pilot zone selector, signed-in badge & account switch | [`SplashView.jsx`](frontend/src/pages/SplashView.jsx) |
| **Overview** | Color-coded risk banner (`Low / Moderate / High / Severe`), interactive 3D status globe, Web Speech API **Listen** readout, **Copy / WhatsApp Share**, and interactive Chart.js (`Line`, `Bar`, `Radar`) 12-hour forecast | [`HomePage.jsx`](frontend/src/pages/HomePage.jsx), [`Climate3DVisual.jsx`](frontend/src/components/Climate3DVisual.jsx) |
| **Live Map** | Waze-style 2D Leaflet map (`Street` & `Satellite` toggle), risk-colored `~1.6 km` active zone ring, **41 seeded New Delhi corridor pins**, **Use My GPS** nearest-zone matcher, searchable bottom pin directory, and **Hazard / Request Help / Offer Help** reporting (always marked `UNVERIFIED`) | [`MapPage.jsx`](frontend/src/pages/MapPage.jsx) |
| **Playbook & SMS Studio** | Winding Before / During / After **Safety Track**, vulnerable group checklists, clickable **4-step Emergency Response Flow**, and a 100% free **SMS + Live Push Studio** (`sms:` native app, `WhatsApp`, `Copy`, and zero-key `ntfy.sh` push alerts) | [`AlertsPage.jsx`](frontend/src/pages/AlertsPage.jsx), [`StorySceneVisual.jsx`](frontend/src/components/StorySceneVisual.jsx) |
| **Sambal Agent** | Bilingual (`EN / हिं`), threshold-grounded climate Q&A helper with one-tap citizen prompts | [`AgentPage.jsx`](frontend/src/pages/AgentPage.jsx) |
| **Data Flow** | Interactive top-to-bottom citizen decision tree branching into *Going Out / Commuting*, *Kids, Elderly & Workers*, and *Emergency or Stuck?* | [`DecisionFlowchart.jsx`](frontend/src/components/DecisionFlowchart.jsx) |
| **Help & Kit** | One-tap `tel:` Delhi emergency numbers, official alert portal links, and persistent `localStorage` emergency kit checklist | [`ResourcesPage.jsx`](frontend/src/pages/ResourcesPage.jsx) |
| **Guided Tour & Feed** | Desktop right rail featuring the **Prakriti Mitra** 6-step guided tour and live community pin feed | [`RightRail.jsx`](frontend/src/components/RightRail.jsx), [`AvatarGuideCard.jsx`](frontend/src/components/AvatarGuideCard.jsx) |

- **Responsive Design:** 3-pane workspace on desktop (`Sidebar + Main Workspace + Right Rail`) collapsing cleanly into a compact single-line mobile header and 5-tab iOS-style bottom bar (**`Map` | `Data Flow` | `Home` | `Playbook` | `Help`** + top-bar **`Agent`** shortcut).

---

## Targeted Pilot Regions (NCT of Delhi)

Sambal tracks **5 distinct Delhi hazard profiles** (expandable to any Indian ward by adding coordinates to [`backend/neighbourhoods.json`](backend/neighbourhoods.json)):

| ID | Neighbourhood | District | Coordinates | Drainage Sensitivity | Primary Hazard Profile |
|---|---|---|---|---|---|
| `ito` | **ITO** | Central Delhi | `28.6353, 77.2250` | High | Yamuna floodplain junction; underpass waterlogging (Minto Bridge / Tilak Marg) & urban heat |
| `anand-vihar` | **Anand Vihar** | Shahdara / East Delhi | `28.6518, 77.3066` | Medium | ISBT & industrial corridor; recurring severe `PM2.5` / `PM10` spikes & commuter heat exposure |
| `dwarka` | **Dwarka** | South West Delhi | `28.5902, 77.0500` | Medium | Residential sub-city; intense afternoon radiant heat & localized sector ponding |
| `rohini` | **Rohini** | North West Delhi | `28.7432, 77.0678` | Medium | Dense residential & school hub; compounding heat + dust risks for elderly, kids & workers |
| `okhla` | **Okhla** | South East Delhi | `28.5246, 77.2793` | High | Industrial estate & Yamuna barrage corridor; monsoon drain overflow + particulate smog |

---

## Open Data, Transparency & Safety Principles

Sambal avoids black-box ML claims where transparent, auditable rules keep citizens safer:

1. **Zero-Key Live Open APIs:**
   - **Weather & Rain:** `https://api.open-meteo.com/v1/forecast` (`temperature_2m`, `apparent_temperature`, `precipitation`, `relative_humidity_2m`)
   - **Air Quality (CAMS):** `https://air-quality-api.open-meteo.com/v1/air-quality` (`pm2_5`, `pm10`, `us_aqi`, `uv_index`)
   - **River Flood Flow (GloFAS):** `https://flood-api.open-meteo.com/v1/flood` (`daily=river_discharge`)
2. **Transparent Threshold Logic (`backend/risk_engine.py`):**
   - **Heat:** `Severe` if `apparent_temp_c >= 45` or `temp_c >= 43`; `High` if `>= 40 / 39`; `Moderate` if `>= 35 / 34`.
   - **Air Quality:** `Severe` if `us_aqi >= 301` or `pm2_5 >= 250`; `High` if `>= 201 / 120`; `Moderate` if `>= 101 / 55`.
   - **Flood:** Combines `precip_mm`, `precip_prob`, `river_discharge_m3s`, and zone `drainage_sensitivity`.
3. **Graceful Offline / Incomplete-Data Honesty:** Missing or timed-out upstream feeds fall back to zone baselines in `neighbourhoods.json` and visibly display `Partial Feeds` or `Baseline Estimate`.
4. **Demo Scenario Simulator:** Switch between `Live Mode`, `Demo: Heatwave`, `Demo: Flood`, and `Demo: Smog` in the top bar to demonstrate extreme hazard behaviour on mild weather days.
5. **No Fake Official Warnings or Fake Helplines:**
   - Crowd pins always start **`UNVERIFIED`** until toggled/verified and never replace IMD / NDMA warnings.
   - All emergency contacts in [`backend/helplines.json`](backend/helplines.json) are official numbers (`112`, `1077`, `1800-11-0093`, `108`, `102`, `1916`, `155305`, `1078`) alongside links to **NDMA SACHET**, **IMD Mausam**, and **CWC FloodWatch**.

---

## Tech Stack & Project Structure

- **Frontend:** React 19, Vite 6, Leaflet `1.9.4`, Chart.js `4.4` (`react-chartjs-2`), Lucide Icons, Web Speech API (`speechSynthesis`)
- **Backend:** Python, FastAPI `0.168`, Uvicorn, `httpx`, Pydantic v2, stdlib PBKDF2-SHA256 auth (`hashlib`, `hmac`, `secrets`)

```text
Sambal/
├── backend/
│   ├── main.py                # FastAPI routes (auth, status, playbook, assistant, reports, resources)
│   ├── risk_engine.py         # Open-Meteo / CAMS / GloFAS fetcher, caching & threshold scoring
│   ├── neighbourhoods.json    # 5 Delhi pilot zones + local vulnerability baselines
│   ├── helplines.json         # Official Delhi / national emergency contacts & portals
│   ├── test_api.py            # Automated API & auth test suite (FastAPI TestClient)
│   └── requirements.txt       # Python dependencies
└── frontend/
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx            # Auth -> Splash -> Workspace flow, desktop & mobile navigation
        ├── api.js             # Typed fetch wrappers for /api/*
        ├── index.css          # Daylight climate theme, mobile responsiveness & Waze sheet styles
        ├── pages/
        │   ├── AuthView.jsx       # Login, Register & Emergency Guest screen
        │   ├── SplashView.jsx     # Bilingual welcome intro & zone selector
        │   ├── HomePage.jsx       # Overview dashboard, Chart.js graphs & share tools
        │   ├── MapPage.jsx        # 2D Leaflet map, GPS matching & searchable pin directory
        │   ├── AlertsPage.jsx     # Safety Track, interactive Response Flow & SMS Studio
        │   ├── AgentPage.jsx      # Bilingual Sambal Q&A assistant
        │   └── ResourcesPage.jsx  # One-tap helplines & emergency grab-bag checklist
        └── components/
            ├── Climate3DVisual.jsx   # Interactive 3D orbital status globe
            ├── DecisionFlowchart.jsx # Interactive citizen situation flowchart
            ├── StorySceneVisual.jsx  # Winding Before/During/After safety track visual
            ├── RightRail.jsx         # Desktop Guided Tour & Community Feed rail
            ├── AvatarGuideCard.jsx   # Prakriti Mitra guided tour card
            └── SambalMascot.jsx      # Visual mascot badge helper
```

---

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/auth/register` | Register a new citizen/volunteer account (PBKDF2-SHA256 hashed) |
| `POST` | `/api/auth/login` | Authenticate user and return session token |
| `GET` | `/api/auth/me` | Fetch current user profile via `Bearer` token |
| `POST` | `/api/auth/logout` | Invalidate active session token |
| `GET` | `/api/neighbourhoods` | List the 5 Delhi pilot neighbourhoods |
| `GET` | `/api/neighbourhoods/nearest` | Match GPS `lat` / `lon` to the nearest pilot zone |
| `GET` | `/api/neighbourhood/{id}/status` | Live/demo Heat, AQI & Flood risk fusion + 12h series + SMS preview |
| `GET` | `/api/alerts/{id}/playbook` | Phase-wise Before/During/After actions & vulnerable group guidance |
| `POST` | `/api/alerts/notify` | Dispatch 100% free zero-key live alert notification via `ntfy.sh` |
| `POST` | `/api/assistant/ask` | Threshold-grounded bilingual Q&A response |
| `GET` | `/api/reports` | List community pins (optionally filtered by `neighbourhood_id`) |
| `POST` | `/api/reports` | Create an unverified Incident, Request Help, or Offer Help pin |
| `PATCH` | `/api/reports/{id}/verify` | Toggle community report verification status |
| `GET` | `/api/resources/{id}` | Official emergency helplines, local guidance & official portals |

---

## Quick Start

### 1. Start the Backend (FastAPI on port `8000`)
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

### 2. Start the Frontend (Vite on port `5173`)
```powershell
cd frontend
npm install   # first run only
npm run dev
```
Open `http://localhost:5173`.

- **Demo Account (Pre-Seeded):** `citizen@sambal.in` / `sambal123` (or register a new account / click **Continue as Guest**).

### 3. Verify Tests & Production Build
```powershell
# Backend API + Auth tests
cd backend
.\.venv\Scripts\python.exe test_api.py

# Frontend production bundle
cd ..\frontend
npm run build
```
