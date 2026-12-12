from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import hmac
import json
from pathlib import Path
import re
import secrets
from typing import Literal
import uuid

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import httpx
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


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=80)
    identifier: str = Field(..., min_length=3, max_length=120)
    password: str = Field(..., min_length=6, max_length=120)
    role: Literal["citizen", "volunteer", "coordinator"] = "citizen"
    neighbourhood_id: str = "ito"


class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=3, max_length=120)
    password: str = Field(..., min_length=6, max_length=120)


class NotifyRequest(BaseModel):
    neighbourhood_id: str = "ito"
    topic: str = Field(..., min_length=3, max_length=64)
    message: str = Field(..., min_length=5, max_length=300)
    scenario: str = "live"
    lang: Literal["en", "hi"] = "en"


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
    {
        "id": "rep-nd-cp",
        "neighbourhood_id": "ito",
        "report_type": "offer_help",
        "category": "drinking_water_available",
        "note": "Connaught Place Outer Circle shaded kiosk providing free chilled drinking water.",
        "lat": 28.6315,
        "lon": 77.2167,
        "verified": True,
        "created_at": "11 mins ago",
    },
    {
        "id": "rep-nd-indiagate",
        "neighbourhood_id": "ito",
        "report_type": "offer_help",
        "category": "shade_shelter_offer",
        "note": "Underpass cooling mist shelter & ORS packets open at Kartavya Path / India Gate.",
        "lat": 28.6129,
        "lon": 77.2295,
        "verified": True,
        "created_at": "17 mins ago",
    },
    {
        "id": "rep-nd-karolbagh",
        "neighbourhood_id": "ito",
        "report_type": "incident",
        "category": "air_smoke",
        "note": "Construction dust & heavy PM spike near Karol Bagh Pusa Road roundabout.",
        "lat": 28.6448,
        "lon": 77.1895,
        "verified": False,
        "created_at": "24 mins ago",
    },
    {
        "id": "rep-nd-kashmere",
        "neighbourhood_id": "ito",
        "report_type": "offer_help",
        "category": "shade_shelter_offer",
        "note": "AC commuter hall & hydration booth open at Kashmere Gate ISBT Terminal.",
        "lat": 28.6675,
        "lon": 77.2282,
        "verified": True,
        "created_at": "15 mins ago",
    },
    {
        "id": "rep-nd-chandni",
        "neighbourhood_id": "ito",
        "report_type": "request_help",
        "category": "heat_relief_need",
        "note": "Shoppers & porters near Red Fort / Chandni Chowk chowk need extra water tankers.",
        "lat": 28.6562,
        "lon": 77.2410,
        "verified": False,
        "created_at": "9 mins ago",
    },
    {
        "id": "rep-nd-aiims",
        "neighbourhood_id": "okhla",
        "report_type": "request_help",
        "category": "medical_aid_need",
        "note": "Outdoor attendants near AIIMS Ring Road gate need shaded canopy & ORS.",
        "lat": 28.5672,
        "lon": 77.2100,
        "verified": False,
        "created_at": "8 mins ago",
    },
    {
        "id": "rep-nd-nizamuddin",
        "neighbourhood_id": "okhla",
        "report_type": "incident",
        "category": "air_smoke",
        "note": "Dense evening vehicular haze near Sarai Kale Khan Ring Road junction.",
        "lat": 28.5892,
        "lon": 77.2584,
        "verified": False,
        "created_at": "29 mins ago",
    },
    {
        "id": "rep-nd-lajpat",
        "neighbourhood_id": "okhla",
        "report_type": "offer_help",
        "category": "shade_shelter_offer",
        "note": "Shaded metro concourse & free water refill at Lajpat Nagar Gate 3.",
        "lat": 28.5677,
        "lon": 77.2433,
        "verified": True,
        "created_at": "20 mins ago",
    },
    {
        "id": "rep-nd-pul",
        "neighbourhood_id": "okhla",
        "report_type": "incident",
        "category": "waterlogging",
        "note": "Standing water watch under Pul Prahladpur railway bridge lane.",
        "lat": 28.4979,
        "lon": 77.2912,
        "verified": False,
        "created_at": "33 mins ago",
    },
    {
        "id": "rep-nd-saket",
        "neighbourhood_id": "okhla",
        "report_type": "incident",
        "category": "fallen_tree",
        "note": "Fallen neem tree branch blocking service lane on Press Enclave Marg, Saket.",
        "lat": 28.5245,
        "lon": 77.2066,
        "verified": False,
        "created_at": "16 mins ago",
    },
    {
        "id": "rep-nd-hauzkhas",
        "neighbourhood_id": "okhla",
        "report_type": "offer_help",
        "category": "drinking_water_available",
        "note": "Chilled drinking water point & first-aid desk outside Hauz Khas Metro.",
        "lat": 28.5494,
        "lon": 77.2001,
        "verified": True,
        "created_at": "13 mins ago",
    },
    {
        "id": "rep-nd-dhaulakuan",
        "neighbourhood_id": "dwarka",
        "report_type": "incident",
        "category": "waterlogging",
        "note": "Drainage backup slowing NH-48 loop near Dhaula Kuan flyover.",
        "lat": 28.5918,
        "lon": 77.1616,
        "verified": False,
        "created_at": "21 mins ago",
    },
    {
        "id": "rep-nd-vasant",
        "neighbourhood_id": "dwarka",
        "report_type": "offer_help",
        "category": "shade_shelter_offer",
        "note": "Volunteer cooling tent & ORS packs on Nelson Mandela Marg, Vasant Kunj.",
        "lat": 28.5293,
        "lon": 77.1525,
        "verified": True,
        "created_at": "18 mins ago",
    },
    {
        "id": "rep-nd-janakpuri",
        "neighbourhood_id": "dwarka",
        "report_type": "request_help",
        "category": "heat_relief_need",
        "note": "Commuters waiting near Janakpuri District Centre bus stand need drinking water.",
        "lat": 28.6289,
        "lon": 77.0811,
        "verified": False,
        "created_at": "10 mins ago",
    },
    {
        "id": "rep-nd-najafgarh",
        "neighbourhood_id": "dwarka",
        "report_type": "request_help",
        "category": "heat_relief_need",
        "note": "High surface heat near Najafgarh Phirni chowk; outdoor vendors need ORS.",
        "lat": 28.6092,
        "lon": 76.9798,
        "verified": False,
        "created_at": "26 mins ago",
    },
    {
        "id": "rep-nd-rajouri",
        "neighbourhood_id": "dwarka",
        "report_type": "incident",
        "category": "air_smoke",
        "note": "Road resurfacing dust plume reducing visibility near Rajouri Garden Ring Rd.",
        "lat": 28.6422,
        "lon": 77.1180,
        "verified": False,
        "created_at": "30 mins ago",
    },
    {
        "id": "rep-nd-punjabibagh",
        "neighbourhood_id": "rohini",
        "report_type": "offer_help",
        "category": "drinking_water_available",
        "note": "Hydration stall & lemon water open near Punjabi Bagh Club Rd crossing.",
        "lat": 28.6689,
        "lon": 77.1312,
        "verified": True,
        "created_at": "12 mins ago",
    },
    {
        "id": "rep-nd-azadpur",
        "neighbourhood_id": "rohini",
        "report_type": "incident",
        "category": "air_smoke",
        "note": "Heavy truck exhaust & particulate smoke outside Azadpur Mandi Gate.",
        "lat": 28.7076,
        "lon": 77.1806,
        "verified": False,
        "created_at": "23 mins ago",
    },
    {
        "id": "rep-nd-civillines",
        "neighbourhood_id": "rohini",
        "report_type": "offer_help",
        "category": "shade_shelter_offer",
        "note": "Community library veranda open as cool rest shelter in Civil Lines.",
        "lat": 28.7062,
        "lon": 77.2116,
        "verified": True,
        "created_at": "19 mins ago",
    },
    {
        "id": "rep-nd-mayurvihar",
        "neighbourhood_id": "anand-vihar",
        "report_type": "incident",
        "category": "waterlogging",
        "note": "Yamuna floodplain low-lying service road checked near Mayur Vihar Phase 1.",
        "lat": 28.6085,
        "lon": 77.2945,
        "verified": False,
        "created_at": "27 mins ago",
    },
    {
        "id": "rep-nd-shahdara",
        "neighbourhood_id": "anand-vihar",
        "report_type": "incident",
        "category": "blocked_road",
        "note": "Traffic choke & heat advisory along GT Road near Shahdara metro.",
        "lat": 28.6788,
        "lon": 77.3145,
        "verified": False,
        "created_at": "14 mins ago",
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


@app.post("/api/alerts/notify")
async def send_free_push_alert(payload: NotifyRequest) -> dict:
    status = await build_neighbourhood_status(
        payload.neighbourhood_id, scenario=payload.scenario
    )
    if not status:
        raise HTTPException(status_code=404, detail="Neighbourhood not found")

    safe_topic = re.sub(r"[^a-zA-Z0-9_-]", "-", payload.topic.strip()).strip("-")
    if len(safe_topic) < 3:
        raise HTTPException(status_code=400, detail="Topic must have at least 3 valid characters")

    risk = status["overall_risk"]
    nb_name = status["neighbourhood"]["name_en"].split(" (")[0]
    ntfy_priority = "urgent" if risk == "severe" else "high" if risk == "high" else "default"
    ntfy_tags = "rotating_light,warning" if risk in ("severe", "high") else "shield"
    title = f"Sambal Alert: {nb_name} ({risk.upper()})"

    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.post(
                f"https://ntfy.sh/{safe_topic}",
                content=payload.message.strip().encode("utf-8"),
                headers={
                    "Title": title,
                    "Priority": ntfy_priority,
                    "Tags": ntfy_tags,
                },
            )
        if resp.status_code >= 400:
            raise HTTPException(
                status_code=502,
                detail=f"ntfy.sh returned status {resp.status_code}",
            )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Could not reach ntfy.sh from this network ({exc.__class__.__name__})",
        ) from exc

    return {
        "delivered": True,
        "provider": "ntfy.sh (100% Free)",
        "topic": safe_topic,
        "subscribe_url": f"https://ntfy.sh/{safe_topic}",
        "priority": ntfy_priority,
        "message": payload.message.strip(),
    }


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


USERS_PATH = Path(__file__).resolve().parent / "users.json"
ACTIVE_TOKENS: dict[str, str] = {}


def _hash_password(password: str, salt: str | None = None) -> tuple[str, str]:
    use_salt = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), use_salt.encode("utf-8"), 120_000)
    return use_salt, dk.hex()


def _verify_password(password: str, salt: str, expected_hex: str) -> bool:
    _, actual_hex = _hash_password(password, salt=salt)
    return hmac.compare_digest(actual_hex, expected_hex)


def _normalize_identifier(raw: str) -> str:
    cleaned = raw.strip().lower()
    if cleaned.startswith("+91") and cleaned[3:].isdigit():
        return cleaned[3:]
    return cleaned


def _public_user(user: dict) -> dict:
    return {
        "id": user["id"],
        "full_name": user["full_name"],
        "identifier": user["identifier"],
        "role": user.get("role", "citizen"),
        "neighbourhood_id": user.get("neighbourhood_id", "ito"),
        "created_at": user.get("created_at", ""),
    }


def _load_users() -> list[dict]:
    if not USERS_PATH.exists():
        salt, pwd_hash = _hash_password("sambal123")
        seed = [
            {
                "id": "usr-demo-1",
                "full_name": "Aarav Sharma",
                "identifier": "citizen@sambal.in",
                "role": "citizen",
                "neighbourhood_id": "ito",
                "salt": salt,
                "password_hash": pwd_hash,
                "created_at": "Seeded Demo Account",
            }
        ]
        _save_users(seed)
        return seed
    with USERS_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


def _save_users(users: list[dict]) -> None:
    with USERS_PATH.open("w", encoding="utf-8") as f:
        json.dump(users, f, indent=2, ensure_ascii=False)


@app.post("/api/auth/register", status_code=201)
async def register_user(payload: RegisterRequest) -> dict:
    nb = get_neighbourhood(payload.neighbourhood_id)
    if not nb:
        raise HTTPException(status_code=400, detail="Selected neighbourhood is invalid")

    norm_id = _normalize_identifier(payload.identifier)
    users = _load_users()
    if any(_normalize_identifier(u["identifier"]) == norm_id for u in users):
        raise HTTPException(status_code=409, detail="An account with this email or mobile already exists")

    salt, pwd_hash = _hash_password(payload.password)
    new_user = {
        "id": f"usr-{uuid.uuid4().hex[:8]}",
        "full_name": payload.full_name.strip(),
        "identifier": norm_id,
        "role": payload.role,
        "neighbourhood_id": payload.neighbourhood_id,
        "salt": salt,
        "password_hash": pwd_hash,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    users.append(new_user)
    _save_users(users)

    token = secrets.token_urlsafe(32)
    ACTIVE_TOKENS[token] = new_user["id"]
    return {"token": token, "user": _public_user(new_user)}


@app.post("/api/auth/login")
async def login_user(payload: LoginRequest) -> dict:
    norm_id = _normalize_identifier(payload.identifier)
    users = _load_users()
    matched = next((u for u in users if _normalize_identifier(u["identifier"]) == norm_id), None)
    if not matched or not _verify_password(payload.password, matched["salt"], matched["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email/mobile or password")

    token = secrets.token_urlsafe(32)
    ACTIVE_TOKENS[token] = matched["id"]
    return {"token": token, "user": _public_user(matched)}


@app.get("/api/auth/me")
async def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing authentication token")
    token = authorization.split(" ", 1)[1].strip()
    user_id = ACTIVE_TOKENS.get(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again")
    users = _load_users()
    matched = next((u for u in users if u["id"] == user_id), None)
    if not matched:
        raise HTTPException(status_code=401, detail="Account not found")
    return {"user": _public_user(matched)}


@app.post("/api/auth/logout")
async def logout_user(authorization: str | None = Header(default=None)) -> dict:
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        ACTIVE_TOKENS.pop(token, None)
    return {"ok": True}
