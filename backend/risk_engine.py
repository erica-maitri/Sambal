from __future__ import annotations

import asyncio
from datetime import datetime, timezone
import json
import math
from pathlib import Path
import time
from typing import Any

import httpx

BASE_DIR = Path(__file__).resolve().parent
NEIGHBOURHOODS_PATH = BASE_DIR / "neighbourhoods.json"
HELPLINES_PATH = BASE_DIR / "helplines.json"

CACHE_TTL_SECONDS = 300
_FEED_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}

RISK_ORDER = {"low": 0, "moderate": 1, "high": 2, "severe": 3}

SCENARIO_OVERRIDES: dict[str, dict[str, Any]] = {
    "heatwave": {
        "temp_c": 44.8,
        "apparent_temp_c": 48.2,
        "uv_index": 9.8,
        "precip_mm": 0.0,
        "precip_prob": 5,
        "pm25": 112.0,
        "us_aqi": 182,
        "river_discharge_m3s": 140.0,
    },
    "monsoon_flood": {
        "temp_c": 29.5,
        "apparent_temp_c": 34.0,
        "uv_index": 2.5,
        "precip_mm": 38.5,
        "precip_prob": 92,
        "pm25": 48.0,
        "us_aqi": 96,
        "river_discharge_m3s": 1450.0,
    },
    "severe_smog": {
        "temp_c": 21.4,
        "apparent_temp_c": 21.0,
        "uv_index": 3.1,
        "precip_mm": 0.0,
        "precip_prob": 5,
        "pm25": 285.0,
        "pm10": 420.0,
        "us_aqi": 335,
        "river_discharge_m3s": 160.0,
    },
}


def load_neighbourhoods() -> list[dict[str, Any]]:
    with NEIGHBOURHOODS_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


def get_neighbourhood(neighbourhood_id: str) -> dict[str, Any] | None:
    for item in load_neighbourhoods():
        if item["id"] == neighbourhood_id:
            return item
    return None


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def find_nearest_neighbourhood(lat: float, lon: float) -> dict[str, Any]:
    neighbourhoods = load_neighbourhoods()
    best_nb = min(neighbourhoods, key=lambda n: _haversine_km(lat, lon, n["lat"], n["lon"]))
    distance_km = round(_haversine_km(lat, lon, best_nb["lat"], best_nb["lon"]), 1)
    return {
        "neighbourhood_id": best_nb["id"],
        "name_en": best_nb["name_en"],
        "name_hi": best_nb["name_hi"],
        "distance_km": distance_km,
        "within_pilot_ncr": distance_km <= 50.0,
    }


def load_helplines() -> dict[str, Any]:
    with HELPLINES_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


async def _fetch_open_meteo_feeds(lat: float, lon: float) -> dict[str, Any]:
    cache_key = f"{lat:.4f},{lon:.4f}"
    now = time.time()
    cached = _FEED_CACHE.get(cache_key)
    if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
        return cached[1]

    weather_url = "https://api.open-meteo.com/v1/forecast"
    aq_url = "https://air-quality-api.open-meteo.com/v1/air-quality"
    flood_url = "https://flood-api.open-meteo.com/v1/flood"

    async with httpx.AsyncClient(timeout=4.0) as client:
        weather_req = client.get(
            weather_url,
            params={
                "latitude": lat,
                "longitude": lon,
                "current": "temperature_2m,apparent_temperature,precipitation,relative_humidity_2m",
                "hourly": "temperature_2m,apparent_temperature,precipitation,precipitation_probability",
                "forecast_days": 1,
                "timezone": "Asia/Kolkata",
            },
        )
        aq_req = client.get(
            aq_url,
            params={
                "latitude": lat,
                "longitude": lon,
                "current": "pm2_5,pm10,us_aqi,uv_index",
                "hourly": "pm2_5,us_aqi",
                "forecast_days": 1,
                "timezone": "Asia/Kolkata",
            },
        )
        flood_req = client.get(
            flood_url,
            params={
                "latitude": lat,
                "longitude": lon,
                "daily": "river_discharge",
                "forecast_days": 3,
            },
        )
        weather_res, aq_res, flood_res = await asyncio.gather(
            weather_req, aq_req, flood_req, return_exceptions=True
        )

    result: dict[str, Any] = {
        "weather": None,
        "air_quality": None,
        "flood": None,
        "live_count": 0,
    }

    if isinstance(weather_res, httpx.Response) and weather_res.status_code == 200:
        result["weather"] = weather_res.json()
        result["live_count"] += 1
    if isinstance(aq_res, httpx.Response) and aq_res.status_code == 200:
        result["air_quality"] = aq_res.json()
        result["live_count"] += 1
    if isinstance(flood_res, httpx.Response) and flood_res.status_code == 200:
        result["flood"] = flood_res.json()
        result["live_count"] += 1

    if result["live_count"] > 0:
        _FEED_CACHE[cache_key] = (now, result)

    return result


def _score_heat(apparent_temp_c: float, temp_c: float) -> str:
    if apparent_temp_c >= 45.0 or temp_c >= 43.0:
        return "severe"
    if apparent_temp_c >= 40.0 or temp_c >= 39.0:
        return "high"
    if apparent_temp_c >= 35.0 or temp_c >= 34.0:
        return "moderate"
    return "low"


def _score_aqi(us_aqi: float, pm25: float) -> str:
    if us_aqi >= 301 or pm25 >= 250.0:
        return "severe"
    if us_aqi >= 201 or pm25 >= 120.0:
        return "high"
    if us_aqi >= 101 or pm25 >= 55.0:
        return "moderate"
    return "low"


def _score_flood(
    precip_mm: float,
    precip_prob: float,
    river_discharge_m3s: float,
    drainage_sensitivity: str,
) -> str:
    high_drain = drainage_sensitivity == "high"
    if precip_mm >= 30.0 or river_discharge_m3s >= 1200.0 or (high_drain and precip_mm >= 20.0):
        return "severe"
    if precip_mm >= 12.0 or river_discharge_m3s >= 700.0 or (high_drain and precip_mm >= 7.0):
        return "high"
    if precip_mm >= 2.5 or precip_prob >= 60 or river_discharge_m3s >= 380.0:
        return "moderate"
    return "low"


def _build_trend_series(
    weather_json: dict[str, Any] | None,
    aq_json: dict[str, Any] | None,
    metrics: dict[str, float],
) -> dict[str, Any]:
    if weather_json and "hourly" in weather_json:
        hourly_w = weather_json["hourly"]
        labels = [t.split("T")[1][:5] for t in hourly_w.get("time", [])[:12]]
        temp_series = [round(float(v or metrics["temp_c"]), 1) for v in hourly_w.get("temperature_2m", [])[:12]]
        rain_series = [round(float(v or 0.0), 1) for v in hourly_w.get("precipitation", [])[:12]]
    else:
        labels = [f"{h:02d}:00" for h in range(8, 20)]
        base_t = metrics["temp_c"]
        offsets = [-5.0, -3.5, -2.0, -0.5, 0.8, 1.5, 1.8, 1.2, 0.0, -1.5, -3.0, -4.2]
        temp_series = [round(base_t + o, 1) for o in offsets]
        rain_series = [round(metrics["precip_mm"] * factor, 1) for factor in [0.4, 0.5, 0.7, 1.0, 1.2, 1.0, 0.8, 0.6, 0.5, 0.4, 0.3, 0.2]]

    if aq_json and "hourly" in aq_json:
        hourly_a = aq_json["hourly"]
        aqi_series = [int(v or metrics["us_aqi"]) for v in hourly_a.get("us_aqi", [])[:12]]
    else:
        base_a = metrics["us_aqi"]
        aqi_offsets = [18, 24, 15, 0, -12, -20, -18, -5, 10, 22, 28, 20]
        aqi_series = [max(25, int(base_a + o)) for o in aqi_offsets]

    return {
        "labels": labels,
        "temperature_c": temp_series,
        "us_aqi": aqi_series,
        "precipitation_mm": rain_series,
    }


def _synthesize_guidance(
    nb: dict[str, Any],
    overall_risk: str,
    levels: dict[str, str],
    metrics: dict[str, float],
    data_completeness: str,
) -> dict[str, Any]:
    heat_lvl = levels["heat"]
    aqi_lvl = levels["aqi"]
    flood_lvl = levels["flood"]

    actions: list[dict[str, str]] = []
    if RISK_ORDER[heat_lvl] >= 2:
        actions.append({
            "id": "stay-indoors-heat",
            "icon": "sun",
            "priority": "urgent",
            "title_en": "Stay indoors 12:00 PM – 3:00 PM",
            "title_hi": "दोपहर 12 से 3 बजे तक घर के अंदर रहें",
            "detail_en": f"Feels like {metrics['apparent_temp_c']:.0f}°C. Avoid direct sun and heavy physical work.",
            "detail_hi": f"महसूस तापमान {metrics['apparent_temp_c']:.0f}°C है। सीधी धूप और भारी काम से बचें।",
        })
        actions.append({
            "id": "hydrate-ors",
            "icon": "droplets",
            "priority": "high",
            "title_en": "Carry 1L+ water or ORS",
            "title_hi": "1 लीटर पानी या ओआरएस साथ रखें",
            "detail_en": "Drink water every 30 minutes even if not thirsty. Check on elderly & kids.",
            "detail_hi": "प्यास न लगने पर भी हर 30 मिनट में पानी पिएं। बुजुर्गों और बच्चों का ध्यान रखें।",
        })

    if RISK_ORDER[aqi_lvl] >= 2:
        actions.append({
            "id": "wear-mask",
            "icon": "shield",
            "priority": "high",
            "title_en": "Wear N95/KN95 mask outdoors",
            "title_hi": "बाहर निकलते समय N95 मास्क पहनें",
            "detail_en": f"US AQI is {int(metrics['us_aqi'])} (PM2.5: {metrics['pm25']:.0f} µg/m³). Skip outdoor exercise.",
            "detail_hi": f"AQI {int(metrics['us_aqi'])} है। बाहर दौड़ने या व्यायाम करने से बचें।",
        })
    elif aqi_lvl == "moderate":
        actions.append({
            "id": "mask-sensitive",
            "icon": "shield",
            "priority": "normal",
            "title_en": "Sensitive groups: mask up on busy roads",
            "title_hi": "भीड़भाड़ वाली सड़कों पर मास्क का उपयोग करें",
            "detail_en": f"Moderate air (US AQI {int(metrics['us_aqi'])}). Children & asthma patients should limit roadside exposure.",
            "detail_hi": f"मध्यम वायु गुणवत्ता (AQI {int(metrics['us_aqi'])})। बच्चे और अस्थमा रोगी मुख्य सड़कों से बचें।",
        })

    if RISK_ORDER[flood_lvl] >= 2:
        actions.append({
            "id": "avoid-underpasses",
            "icon": "waves",
            "priority": "urgent",
            "title_en": "Avoid underpasses & low lanes",
            "title_hi": "अंडरपास और निचली सड़कों से बचें",
            "detail_en": nb["local_notes_en"],
            "detail_hi": nb["local_notes_hi"],
        })

    if len(actions) < 3:
        actions.append({
            "id": "keep-alerts-ready",
            "icon": "bell",
            "priority": "normal",
            "title_en": "Keep phone charged & check local updates",
            "title_hi": "फोन चार्ज रखें और स्थानीय अपडेट देखें",
            "detail_en": "Save DDMA 1077 and emergency 112 for quick access if conditions change.",
            "detail_hi": "स्थिति बदलने पर तुरंत मदद के लिए 1077 और 112 नंबर सहेज कर रखें।",
        })
    if len(actions) < 3:
        actions.append({
            "id": "hydrate-basic",
            "icon": "droplets",
            "priority": "normal",
            "title_en": "Carry water & dress for local conditions",
            "title_hi": "पानी साथ रखें और मौसम के अनुसार कपड़े पहनें",
            "detail_en": "Check local neighbourhood pins on the Map before commuting.",
            "detail_hi": "निकलने से पहले मैप पर स्थानीय लोगों की रिपोर्ट देखें।",
        })
    if len(actions) < 3:
        actions.append({
            "id": "check-neighbours",
            "icon": "shield",
            "priority": "normal",
            "title_en": "Check on elderly neighbours & outdoor workers",
            "title_hi": "बुजुर्गों और बाहरी कामगारों का हाल पूछें",
            "detail_en": "Use the Map tab to report hazards or offer drinking water and shade.",
            "detail_hi": "मैप टैब से समस्या रिपोर्ट करें या पानी व छाया की मदद साझा करें।",
        })

    # Plain-language 1–2 sentence headline summary
    summary_parts_en: list[str] = []
    summary_parts_hi: list[str] = []
    if RISK_ORDER[heat_lvl] >= 2:
        summary_parts_en.append(f"Dangerous heat ({metrics['apparent_temp_c']:.0f}°C feels-like)")
        summary_parts_hi.append(f"खतरनाक गर्मी ({metrics['apparent_temp_c']:.0f}°C जैसा तापमान)")
    if RISK_ORDER[aqi_lvl] >= 2:
        summary_parts_en.append(f"unhealthy air (AQI {int(metrics['us_aqi'])})")
        summary_parts_hi.append(f"खराब हवा (AQI {int(metrics['us_aqi'])})")
    elif aqi_lvl == "moderate":
        summary_parts_en.append(f"moderate air pollution (AQI {int(metrics['us_aqi'])})")
        summary_parts_hi.append(f"मध्यम वायु प्रदूषण (AQI {int(metrics['us_aqi'])})")
    if RISK_ORDER[flood_lvl] >= 2:
        summary_parts_en.append(f"waterlogging/flood risk ({metrics['precip_mm']:.1f} mm rain)")
        summary_parts_hi.append(f"जलभराव/बाढ़ का खतरा ({metrics['precip_mm']:.1f} mm बारिश)")

    if summary_parts_en:
        joined_en = ", ".join(summary_parts_en)
        joined_hi = ", ".join(summary_parts_hi)
        summary_en = f"{nb['name_en']} currently faces {joined_en}. Follow the action steps below before stepping out."
        summary_hi = f"{nb['name_hi']} में अभी {joined_hi} है। बाहर निकलने से पहले नीचे दिए गए कदम अपनाएं।"
    else:
        summary_en = f"Conditions in {nb['name_en']} are currently manageable, with mild environmental caution recommended."
        summary_hi = f"{nb['name_hi']} में स्थिति अभी सामान्य है, फिर भी बुनियादी सावधानी बरतें।"

    if data_completeness != "live":
        summary_en += " Some feeds are using cached/baseline estimates—verify urgent local alerts."
        summary_hi += " कुछ डेटा अनुमान पर आधारित है—स्थानीय प्रशासन के अलर्ट की पुष्टि करें।"

    sms_en = f"SAMBAL {nb['id'].upper()} [{overall_risk.upper()}]: {actions[0]['title_en']}. {actions[1]['title_en'] if len(actions) > 1 else ''} Helpline: 1077/112."
    sms_hi = f"SAMBAL {nb['id'].upper()} [{overall_risk.upper()}]: {actions[0]['title_hi']}। मदद: 1077/112."

    return {
        "summary_en": summary_en,
        "summary_hi": summary_hi,
        "actions": actions[:4],
        "sms_preview_en": sms_en[:160],
        "sms_preview_hi": sms_hi[:160],
    }


async def build_neighbourhood_status(
    neighbourhood_id: str,
    scenario: str = "live",
) -> dict[str, Any] | None:
    nb = get_neighbourhood(neighbourhood_id)
    if not nb:
        return None

    baseline = nb["fallback_baseline"]
    now_iso = datetime.now(timezone.utc).astimezone().isoformat(timespec="minutes")

    weather_json: dict[str, Any] | None = None
    aq_json: dict[str, Any] | None = None
    flood_json: dict[str, Any] | None = None

    if scenario in SCENARIO_OVERRIDES:
        ov = SCENARIO_OVERRIDES[scenario]
        metrics = {
            "temp_c": float(ov.get("temp_c", baseline["temp_c"])),
            "apparent_temp_c": float(ov.get("apparent_temp_c", baseline["apparent_temp_c"])),
            "precip_mm": float(ov.get("precip_mm", baseline["precip_mm"])),
            "precip_prob": float(ov.get("precip_prob", baseline["precip_prob"])),
            "pm25": float(ov.get("pm25", baseline["pm25"])),
            "pm10": float(ov.get("pm10", baseline["pm10"])),
            "us_aqi": float(ov.get("us_aqi", baseline["us_aqi"])),
            "uv_index": float(ov.get("uv_index", baseline["uv_index"])),
            "river_discharge_m3s": float(ov.get("river_discharge_m3s", baseline["river_discharge_m3s"])),
        }
        weather_status = "simulated"
        aq_status = "simulated"
        flood_status = "simulated"
        data_completeness = "simulated"
    else:
        feeds = await _fetch_open_meteo_feeds(nb["lat"], nb["lon"])
        weather_json = feeds["weather"]
        aq_json = feeds["air_quality"]
        flood_json = feeds["flood"]

        metrics = dict(baseline)
        if weather_json and "current" in weather_json:
            cur = weather_json["current"]
            metrics["temp_c"] = float(cur.get("temperature_2m", baseline["temp_c"]))
            metrics["apparent_temp_c"] = float(cur.get("apparent_temperature", baseline["apparent_temp_c"]))
            metrics["precip_mm"] = float(cur.get("precipitation", baseline["precip_mm"]))
            hourly_probs = weather_json.get("hourly", {}).get("precipitation_probability", [])
            if hourly_probs:
                metrics["precip_prob"] = float(hourly_probs[0] or baseline["precip_prob"])
            weather_status = "live"
        else:
            weather_status = "fallback"

        if aq_json and "current" in aq_json:
            cur_a = aq_json["current"]
            metrics["pm25"] = float(cur_a.get("pm2_5", baseline["pm25"]))
            metrics["pm10"] = float(cur_a.get("pm10", baseline["pm10"]))
            metrics["us_aqi"] = float(cur_a.get("us_aqi", baseline["us_aqi"]))
            metrics["uv_index"] = float(cur_a.get("uv_index", baseline["uv_index"]))
            aq_status = "live"
        else:
            aq_status = "fallback"

        if flood_json and "daily" in flood_json:
            discharges = flood_json["daily"].get("river_discharge", [])
            if discharges and discharges[0] is not None:
                metrics["river_discharge_m3s"] = float(discharges[0])
                flood_status = "live"
            else:
                flood_status = "partial"
        else:
            flood_status = "fallback"

        live_feeds = sum(1 for s in (weather_status, aq_status, flood_status) if s == "live")
        if live_feeds == 3:
            data_completeness = "live"
        elif live_feeds > 0:
            data_completeness = "partial"
        else:
            data_completeness = "fallback"

    heat_level = _score_heat(metrics["apparent_temp_c"], metrics["temp_c"])
    aqi_level = _score_aqi(metrics["us_aqi"], metrics["pm25"])
    flood_level = _score_flood(
        metrics["precip_mm"],
        metrics["precip_prob"],
        metrics["river_discharge_m3s"],
        nb["drainage_sensitivity"],
    )

    levels = {"heat": heat_level, "aqi": aqi_level, "flood": flood_level}
    max_score = max(RISK_ORDER[v] for v in levels.values())
    high_count = sum(1 for v in levels.values() if RISK_ORDER[v] >= 2)
    if max_score == 2 and high_count >= 2:
        overall_risk = "severe"
    else:
        overall_risk = next(k for k, v in RISK_ORDER.items() if v == max_score)

    guidance = _synthesize_guidance(nb, overall_risk, levels, metrics, data_completeness)
    trends = _build_trend_series(weather_json, aq_json, metrics)

    return {
        "neighbourhood": {
            "id": nb["id"],
            "name_en": nb["name_en"],
            "name_hi": nb["name_hi"],
            "district": nb["district"],
            "lat": nb["lat"],
            "lon": nb["lon"],
            "radius_m": nb["radius_m"],
            "drainage_sensitivity": nb["drainage_sensitivity"],
            "profile_en": nb["profile_en"],
            "profile_hi": nb["profile_hi"],
            "local_notes_en": nb["local_notes_en"],
            "local_notes_hi": nb["local_notes_hi"],
        },
        "scenario": scenario,
        "overall_risk": overall_risk,
        "data_completeness": data_completeness,
        "updated_at": now_iso,
        "summary_en": guidance["summary_en"],
        "summary_hi": guidance["summary_hi"],
        "actions": guidance["actions"],
        "sms_preview_en": guidance["sms_preview_en"],
        "sms_preview_hi": guidance["sms_preview_hi"],
        "hazards": {
            "heat": {
                "level": heat_level,
                "headline_en": f"{metrics['temp_c']:.1f}°C (Feels {metrics['apparent_temp_c']:.1f}°C)",
                "headline_hi": f"{metrics['temp_c']:.1f}°C (महसूस {metrics['apparent_temp_c']:.1f}°C)",
                "metric_label": f"UV {metrics['uv_index']:.1f}",
                "threshold_rule_en": "Severe ≥45°C feels-like | High ≥40°C | Moderate ≥35°C",
                "source": "Open-Meteo Weather API",
                "data_status": weather_status,
                "value": round(metrics["apparent_temp_c"], 1),
            },
            "aqi": {
                "level": aqi_level,
                "headline_en": f"US AQI {int(metrics['us_aqi'])} · PM2.5 {metrics['pm25']:.0f} µg/m³",
                "headline_hi": f"US AQI {int(metrics['us_aqi'])} · PM2.5 {metrics['pm25']:.0f} µg/m³",
                "metric_label": f"PM10 {metrics['pm10']:.0f} µg/m³",
                "threshold_rule_en": "Severe AQI ≥301 | High ≥201 | Moderate ≥101",
                "source": "Open-Meteo Air Quality (CAMS)",
                "data_status": aq_status,
                "value": int(metrics["us_aqi"]),
            },
            "flood": {
                "level": flood_level,
                "headline_en": f"{metrics['precip_mm']:.1f} mm rain · River {metrics['river_discharge_m3s']:.0f} m³/s",
                "headline_hi": f"{metrics['precip_mm']:.1f} mm बारिश · नदी बहाव {metrics['river_discharge_m3s']:.0f} m³/s",
                "metric_label": f"Drainage sensitivity: {nb['drainage_sensitivity']}",
                "threshold_rule_en": "Combines rainfall intensity, GloFAS river discharge & local drainage risk",
                "source": "Open-Meteo Weather + GloFAS Flood API",
                "data_status": flood_status,
                "value": round(metrics["precip_mm"], 1),
            },
        },
        "trends": trends,
    }


def build_playbook(status: dict[str, Any]) -> dict[str, Any]:
    levels = {k: v["level"] for k, v in status["hazards"].items()}
    primary_hazard = max(levels.keys(), key=lambda k: RISK_ORDER[levels[k]])

    return {
        "primary_hazard": primary_hazard,
        "overall_risk": status["overall_risk"],
        "phases": {
            "before": [
                {
                    "id": "prep-water",
                    "text_en": "Fill 2L+ clean drinking water and keep ORS packets ready.",
                    "text_hi": "कम से कम 2 लीटर साफ पानी भरें और ओआरएस पैकेट तैयार रखें।",
                },
                {
                    "id": "prep-power",
                    "text_en": "Charge mobile phone, power bank, and save 1077 (DDMA) & 112.",
                    "text_hi": "मोबाइल व पावर बैंक चार्ज रखें और 1077 व 112 नंबर सेव करें।",
                },
                {
                    "id": "prep-mask",
                    "text_en": "Keep N95 masks and essential medicines in a grab-bag.",
                    "text_hi": "आपातकालीन बैग में N95 मास्क और जरूरी दवाइयाँ रखें।",
                },
            ],
            "during": [
                {
                    "id": "dur-heat",
                    "text_en": "Avoid direct outdoor exposure 12–3 PM; move immediately to shade if dizzy.",
                    "text_hi": "दोपहर 12–3 बजे बाहर न निकलें; चक्कर आने पर तुरंत छाया में जाएं।",
                },
                {
                    "id": "dur-flood",
                    "text_en": "Never walk or drive through submerged underpasses or near live electric poles.",
                    "text_hi": "जलमग्न अंडरपास या बिजली के खंभों के पास से न गुजरें।",
                },
                {
                    "id": "dur-aqi",
                    "text_en": "Keep windows shut during peak smog hours and wear an N95 mask outside.",
                    "text_hi": "प्रदूषण के समय खिड़कियाँ बंद रखें और बाहर N95 मास्क लगाएं।",
                },
            ],
            "after": [
                {
                    "id": "aft-water",
                    "text_en": "Drink only boiled/filtered water after heavy flooding; watch for contamination.",
                    "text_hi": "बाढ़ के बाद केवल उबला या फ़िल्टर किया हुआ पानी ही पिएं।",
                },
                {
                    "id": "aft-report",
                    "text_en": "Report fallen wires, trees, or severe waterlogging to 155305 / 1077 or Sambal Map.",
                    "text_hi": "गिरे तार, पेड़ या जलभराव की सूचना 155305 / 1077 या संबल मैप पर दें।",
                },
            ],
        },
        "vulnerable_groups": [
            {
                "group_en": "Elderly & Chronic Illness",
                "group_hi": "बुजुर्ग और गंभीर रोगी",
                "steps_en": "Check hydration every 2 hours, keep indoor rooms cross-ventilated or cooled, and avoid morning/evening smog walks.",
                "steps_hi": "हर 2 घंटे में पानी पिलाएं, कमरा ठंडा रखें और धुंध में सुबह-शाम की सैर टालें।",
            },
            {
                "group_en": "Children & Students",
                "group_hi": "बच्चे और छात्र",
                "steps_en": "Send a full water bottle and cap; cancel outdoor sports when AQI > 200 or feels-like temp > 40°C.",
                "steps_hi": "पानी की बोतल और टोपी साथ भेजें; AQI 200+ या 40°C+ गर्मी में बाहरी खेल बंद रखें।",
            },
            {
                "group_en": "Outdoor Workers & Commuters",
                "group_hi": "बाहरी कामगार और यात्री",
                "steps_en": "Take 10-minute shade breaks every hour, use wet cloth cooling, and check route flood pins before starting.",
                "steps_hi": "हर घंटे 10 मिनट छाया में आराम करें और निकलने से पहले रास्ते के जलभराव की जांच करें।",
            },
        ],
    }


def answer_assistant_question(
    status: dict[str, Any],
    question: str,
    lang: str = "en",
) -> dict[str, Any]:
    q = question.strip().lower()
    nb = status["neighbourhood"]
    heat = status["hazards"]["heat"]
    aqi = status["hazards"]["aqi"]
    flood = status["hazards"]["flood"]

    if any(w in q for w in ["flood", "rain", "waterlog", "road", "commute", "बाढ़", "बारिश", "रास्ता"]):
        ans_en = (
            f"Flood/waterlogging risk in {nb['name_en']} is currently {flood['level'].upper()} "
            f"({flood['headline_en']}). {nb['local_notes_en']} If water rises above ankle height, turn back and dial 1077 (DDMA) or 1800-11-0093."
        )
        ans_hi = (
            f"{nb['name_hi']} में अभी बाढ़/जलभराव का स्तर {flood['level'].upper()} है ({flood['headline_hi']})। "
            f"{nb['local_notes_hi']} पानी भरने पर तुरंत लौट जाएं और 1077 या 1800-11-0093 पर कॉल करें।"
        )
    elif any(w in q for w in ["heat", "hot", "sun", "stroke", "dehydrat", "गर्मी", "लू", "धूप"]):
        ans_en = (
            f"Heat risk in {nb['name_en']} is {heat['level'].upper()} ({heat['headline_en']}). "
            "Avoid non-essential outdoor trips between 12 PM and 3 PM, drink water/ORS every 30 minutes, "
            "and if someone feels dizzy or stops sweating, move them to shade and call 108/102 immediately."
        )
        ans_hi = (
            f"{nb['name_hi']} में गर्मी का स्तर {heat['level'].upper()} है ({heat['headline_hi']})। "
            "दोपहर 12 से 3 बजे बाहर न निकलें, हर 30 मिनट में पानी/ओआरएस लें। चक्कर या बेहोशी होने पर तुरंत छाया में ले जाएं और 108/102 पर कॉल करें।"
        )
    elif any(w in q for w in ["air", "aqi", "mask", "pollut", "smog", "breath", "हवा", "मास्क", "प्रदूषण"]):
        ans_en = (
            f"Air quality in {nb['name_en']} is {aqi['level'].upper()} ({aqi['headline_en']}). "
            "Wear a snug N95/KN95 mask outdoors, avoid outdoor workouts, and keep children and asthma patients indoors."
        )
        ans_hi = (
            f"{nb['name_hi']} में वायु गुणवत्ता {aqi['level'].upper()} है ({aqi['headline_hi']})। "
            "बाहर N95 मास्क पहनें, भारी व्यायाम न करें और बच्चों व अस्थमा रोगियों को अंदर रखें।"
        )
    elif any(w in q for w in ["kit", "carry", "pack", "bag", "emergency", "तैयारी", "किट"]):
        ans_en = (
            "Pack a compact emergency kit: 2L drinking water + ORS, N95 mask, power bank + charging cable, "
            "basic first-aid/personal medicines, flashlight, waterproof pouch for IDs, and saved helpline numbers (112, 1077)."
        )
        ans_hi = (
            "आपातकालीन किट में रखें: 2 लीटर पानी + ओआरएस, N95 मास्क, चार्ज पावर बैंक, जरूरी दवाइयाँ, टॉर्च, दस्तावेजों के लिए वाटरप्रूफ पाउच और 112/1077 नंबर।"
        )
    else:
        ans_en = (
            f"Overall risk in {nb['name_en']} is {status['overall_risk'].upper()}. "
            f"{status['summary_en']} Top step now: {status['actions'][0]['title_en']}."
        )
        ans_hi = (
            f"{nb['name_hi']} में कुल जोखिम {status['overall_risk'].upper()} है। "
            f"{status['summary_hi']} सबसे जरूरी कदम: {status['actions'][0]['title_hi']}।"
        )

    return {
        "answer": ans_hi if lang == "hi" else ans_en,
        "answer_en": ans_en,
        "answer_hi": ans_hi,
        "grounded_on": {
            "neighbourhood": nb["id"],
            "overall_risk": status["overall_risk"],
            "data_completeness": status["data_completeness"],
        },
        "disclaimer_en": "Guidance is derived from current open-data thresholds and official preparedness rules—not an official disaster declaration.",
        "disclaimer_hi": "यह सलाह खुले डेटा और आधिकारिक सुरक्षा नियमों पर आधारित है, आधिकारिक आपदा घोषणा नहीं।",
    }
