from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal
import uuid

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from risk_engine import (
    answer_assistant_question,
    build_neighbourhood_status,
    build_playbook,
    get_neighbourhood,
    load_helplines,
    load_neighbourhoods,
)

app = FastAPI(
    title="Sambal (संबल) API",
    description="Neighbourhood Action Intelligence backend for Delhi climate & disaster resilience.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AssistantRequest(BaseModel):
    neighbourhood_id: str = "ito"
    question: str = Field(..., min_length=2, max_length=300)
    scenario: str = "live"
    lang: Literal["en", "hi"] = "en"


class ReportCreate(BaseModel):
    neighbourhood_id: str
    category: Literal[
        "waterlogging",
        "blocked_road",
        "heat_relief_need",
        "fallen_tree",
        "air_smoke",
    ]
    note: str = Field(..., min_length=3, max_length=240)
    lat: float | None = None
    lon: float | None = None


COMMUNITY_REPORTS: list[dict] = [
    {
        "id": "rep-ito-1",
        "neighbourhood_id": "ito",
        "category": "waterlogging",
        "note": "Ankle-deep water near Minto Bridge approach lane; traffic slowing.",
        "lat": 28.6328,
        "lon": 77.2292,
        "verified": False,
        "created_at": "18 mins ago",
    },
    {
        "id": "rep-anand-1",
        "neighbourhood_id": "anand-vihar",
        "category": "air_smoke",
        "note": "Heavy roadside dust and bus exhaust haze outside ISBT gate.",
        "lat": 28.6494,
        "lon": 77.3112,
        "verified": False,
        "created_at": "27 mins ago",
    },
    {
        "id": "rep-dwarka-1",
        "neighbourhood_id": "dwarka",
        "category": "heat_relief_need",
        "note": "Drinking water kiosk empty near Sector 10 metro bus stop.",
        "lat": 28.5845,
        "lon": 77.0568,
        "verified": False,
        "created_at": "42 mins ago",
    },
    {
        "id": "rep-okhla-1",
        "neighbourhood_id": "okhla",
        "category": "blocked_road",
        "note": "Drain overflow slowing one lane on Okhla Estate Marg.",
        "lat": 28.5290,
        "lon": 77.2741,
        "verified": False,
        "created_at": "35 mins ago",
    },
]


@app.get("/api/health")
async def health() -> dict:
    return {"status": "ok", "service": "Sambal API"}


@app.get("/api/neighbourhoods")
async def list_neighbourhoods() -> dict:
    items = [
        {
            "id": n["id"],
            "name_en": n["name_en"],
            "name_hi": n["name_hi"],
            "district": n["district"],
            "lat": n["lat"],
            "lon": n["lon"],
            "radius_m": n["radius_m"],
            "drainage_sensitivity": n["drainage_sensitivity"],
        }
        for n in load_neighbourhoods()
    ]
    return {"neighbourhoods": items}


@app.get("/api/neighbourhood/{neighbourhood_id}/status")
async def get_neighbourhood_status(
    neighbourhood_id: str,
    scenario: str = Query(default="live"),
) -> dict:
    status = await build_neighbourhood_status(neighbourhood_id, scenario=scenario)
    if not status:
        raise HTTPException(status_code=404, detail="Neighbourhood not found")
    return status


@app.get("/api/alerts/{neighbourhood_id}/playbook")
async def get_playbook(
    neighbourhood_id: str,
    scenario: str = Query(default="live"),
) -> dict:
    status = await build_neighbourhood_status(neighbourhood_id, scenario=scenario)
    if not status:
        raise HTTPException(status_code=404, detail="Neighbourhood not found")
    return {
        "neighbourhood": status["neighbourhood"],
        "scenario": scenario,
        "sms_preview_en": status["sms_preview_en"],
        "sms_preview_hi": status["sms_preview_hi"],
        "playbook": build_playbook(status),
    }


@app.post("/api/assistant/ask")
async def ask_assistant(payload: AssistantRequest) -> dict:
    status = await build_neighbourhood_status(
        payload.neighbourhood_id, scenario=payload.scenario
    )
    if not status:
        raise HTTPException(status_code=404, detail="Neighbourhood not found")
    return answer_assistant_question(status, payload.question, lang=payload.lang)


@app.get("/api/reports")
async def list_reports(neighbourhood_id: str | None = None) -> dict:
    if neighbourhood_id:
        filtered = [r for r in COMMUNITY_REPORTS if r["neighbourhood_id"] == neighbourhood_id]
        return {"reports": filtered}
    return {"reports": COMMUNITY_REPORTS}


@app.post("/api/reports", status_code=201)
async def create_report(payload: ReportCreate) -> dict:
    nb = get_neighbourhood(payload.neighbourhood_id)
    if not nb:
        raise HTTPException(status_code=404, detail="Neighbourhood not found")

    lat = payload.lat if payload.lat is not None else nb["lat"] + 0.002
    lon = payload.lon if payload.lon is not None else nb["lon"] - 0.002

    new_report = {
        "id": f"rep-{uuid.uuid4().hex[:6]}",
        "neighbourhood_id": payload.neighbourhood_id,
        "category": payload.category,
        "note": payload.note.strip(),
        "lat": round(lat, 5),
        "lon": round(lon, 5),
        "verified": False,  # Always starts unverified
        "created_at": datetime.now(timezone.utc).astimezone().strftime("%H:%M IST"),
    }
    COMMUNITY_REPORTS.insert(0, new_report)
    return {"report": new_report}


@app.patch("/api/reports/{report_id}/verify")
async def toggle_verify_report(report_id: str) -> dict:
    for rep in COMMUNITY_REPORTS:
        if rep["id"] == report_id:
            rep["verified"] = not rep["verified"]
            return {"report": rep}
    raise HTTPException(status_code=404, detail="Report not found")


@app.get("/api/resources/{neighbourhood_id}")
async def get_resources(neighbourhood_id: str) -> dict:
    nb = get_neighbourhood(neighbourhood_id)
    if not nb:
        raise HTTPException(status_code=404, detail="Neighbourhood not found")
    data = load_helplines()
    return {
        "neighbourhood": {
            "id": nb["id"],
            "name_en": nb["name_en"],
            "name_hi": nb["name_hi"],
            "district": nb["district"],
            "local_notes_en": nb["local_notes_en"],
            "local_notes_hi": nb["local_notes_hi"],
        },
        "helplines": data["helplines"],
        "official_portals": data["official_portals"],
    }
