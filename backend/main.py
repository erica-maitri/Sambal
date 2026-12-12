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
    find_nearest_neighbourhood,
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
    report_type: Literal["incident", "request_help", "offer_help"] = "incident"
    category: Literal[
        "waterlogging",
        "blocked_road",
        "heat_relief_need",
        "fallen_tree",
        "air_smoke",
        "drinking_water_available",
        "shade_shelter_offer",
        "medical_aid_need",
    ]
    note: str = Field(..., min_length=3, max_length=240)
    lat: float | None = None
    lon: float | None = None


COMMUNITY_REPORTS: list[dict] = [
    {
        "id": "rep-ito-1",
        "neighbourhood_id": "ito",
        "report_type": "incident",
        "category": "waterlogging",
        "note": "Ankle-deep water near Minto Bridge approach lane; traffic slowing.",
        "lat": 28.6328,
        "lon": 77.2292,
        "verified": False,
        "created_at": "18 mins ago",
    },
    {
        "id": "rep-ito-2",
        "neighbourhood_id": "ito",
        "report_type": "offer_help",
        "category": "drinking_water_available",
        "note": "Shaded drinking water & ORS stall open near Tilak Marg bus shelter.",
        "lat": 28.6368,
        "lon": 77.2225,
        "verified": False,
        "created_at": "12 mins ago",
    },
    {
        "id": "rep-ito-3",
        "neighbourhood_id": "ito",
        "report_type": "request_help",
        "category": "heat_relief_need",
        "note": "Outdoor rickshaw stand near Vikas Minar needs extra water bottles.",
        "lat": 28.6315,
        "lon": 77.2412,
        "verified": False,
        "created_at": "9 mins ago",
    },
    {
        "id": "rep-anand-1",
        "neighbourhood_id": "anand-vihar",
        "report_type": "incident",
        "category": "air_smoke",
        "note": "Heavy roadside dust and bus exhaust haze outside ISBT gate.",
        "lat": 28.6494,
        "lon": 77.3112,
        "verified": False,
        "created_at": "27 mins ago",
    },
    {
        "id": "rep-anand-2",
        "neighbourhood_id": "anand-vihar",
        "report_type": "offer_help",
        "category": "shade_shelter_offer",
        "note": "Air-cooled metro concourse waiting hall & mask desk at Anand Vihar.",
        "lat": 28.6469,
        "lon": 77.3158,
        "verified": False,
        "created_at": "15 mins ago",
    },
    {
        "id": "rep-anand-3",
        "neighbourhood_id": "anand-vihar",
        "report_type": "request_help",
        "category": "medical_aid_need",
        "note": "Commuter near railway footbridge experiencing breathing discomfort.",
        "lat": 28.6531,
        "lon": 77.3029,
        "verified": False,
        "created_at": "7 mins ago",
    },
    {
        "id": "rep-dwarka-1",
        "neighbourhood_id": "dwarka",
        "report_type": "request_help",
        "category": "heat_relief_need",
        "note": "Drinking water kiosk empty near Sector 10 metro bus stop.",
        "lat": 28.5845,
        "lon": 77.0568,
        "verified": False,
        "created_at": "42 mins ago",
    },
    {
        "id": "rep-dwarka-2",
        "neighbourhood_id": "dwarka",
        "report_type": "offer_help",
        "category": "drinking_water_available",
        "note": "Community RWA opened cold water & shaded bench at Sector 12 Market.",
        "lat": 28.5924,
        "lon": 77.0435,
        "verified": False,
        "created_at": "21 mins ago",
    },
    {
        "id": "rep-dwarka-3",
        "neighbourhood_id": "dwarka",
        "report_type": "incident",
        "category": "fallen_tree",
        "note": "Broken branch blocking left lane near Sector 6 crossing.",
        "lat": 28.5891,
        "lon": 77.0612,
        "verified": False,
        "created_at": "11 mins ago",
    },
    {
        "id": "rep-rohini-1",
        "neighbourhood_id": "rohini",
        "report_type": "incident",
        "category": "waterlogging",
        "note": "Rain puddle forming near Rohini West metro exit lane.",
        "lat": 28.7156,
        "lon": 77.1149,
        "verified": False,
        "created_at": "31 mins ago",
    },
    {
        "id": "rep-rohini-2",
        "neighbourhood_id": "rohini",
        "report_type": "offer_help",
        "category": "shade_shelter_offer",
        "note": "Local school gate shaded canopy & ORS packets for parents.",
        "lat": 28.7385,
        "lon": 77.0714,
        "verified": False,
        "created_at": "19 mins ago",
    },
    {
        "id": "rep-rohini-3",
        "neighbourhood_id": "rohini",
        "report_type": "request_help",
        "category": "heat_relief_need",
        "note": "Elderly resident near Sector 16 park needs shaded transport.",
        "lat": 28.7462,
        "lon": 77.0641,
        "verified": False,
        "created_at": "6 mins ago",
    },
    {
        "id": "rep-okhla-1",
        "neighbourhood_id": "okhla",
        "report_type": "incident",
        "category": "blocked_road",
        "note": "Drain overflow slowing one lane on Okhla Estate Marg.",
        "lat": 28.5290,
        "lon": 77.2741,
        "verified": False,
        "created_at": "35 mins ago",
    },
    {
        "id": "rep-okhla-2",
        "neighbourhood_id": "okhla",
        "report_type": "offer_help",
        "category": "drinking_water_available",
        "note": "Volunteer booth offering clean water & masks near Govindpuri metro.",
        "lat": 28.5322,
        "lon": 77.2654,
        "verified": False,
        "created_at": "16 mins ago",
    },
    {
        "id": "rep-okhla-3",
        "neighbourhood_id": "okhla",
        "report_type": "incident",
        "category": "air_smoke",
        "note": "Visible industrial dust plume along Maa Anandmayee Marg.",
        "lat": 28.5215,
        "lon": 77.2838,
        "verified": False,
        "created_at": "8 mins ago",
    },
    {
        "id": "rep-ito-4",
        "neighbourhood_id": "ito",
        "report_type": "incident",
        "category": "blocked_road",
        "note": "Traffic diversion near Yamuna Bank barrage approach due to puddle.",
        "lat": 28.6238,
        "lon": 77.2586,
        "verified": False,
        "created_at": "14 mins ago",
    },
    {
        "id": "rep-anand-4",
        "neighbourhood_id": "anand-vihar",
        "report_type": "offer_help",
        "category": "drinking_water_available",
        "note": "N95 masks & chilled drinking water tank near Kaushambi border gate.",
        "lat": 28.6418,
        "lon": 77.3195,
        "verified": True,
        "created_at": "22 mins ago",
    },
    {
        "id": "rep-dwarka-4",
        "neighbourhood_id": "dwarka",
        "report_type": "incident",
        "category": "waterlogging",
        "note": "Slow-draining rainwater near Palam Flyover underpass lane.",
        "lat": 28.5805,
        "lon": 77.0815,
        "verified": False,
        "created_at": "19 mins ago",
    },
    {
        "id": "rep-rohini-4",
        "neighbourhood_id": "rohini",
        "report_type": "offer_help",
        "category": "drinking_water_available",
        "note": "Community cooling tent & lemon water counter at Madhuban Chowk.",
        "lat": 28.7032,
        "lon": 77.1328,
        "verified": True,
        "created_at": "25 mins ago",
    },
    {
        "id": "rep-okhla-4",
        "neighbourhood_id": "okhla",
        "report_type": "request_help",
        "category": "heat_relief_need",
        "note": "Delivery riders resting near Nehru Place footover bridge need water refills.",
        "lat": 28.5488,
        "lon": 77.2519,
        "verified": False,
        "created_at": "5 mins ago",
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


@app.get("/api/neighbourhoods/nearest")
async def nearest_neighbourhood(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
) -> dict:
    return find_nearest_neighbourhood(lat, lon)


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
        "report_type": payload.report_type,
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
