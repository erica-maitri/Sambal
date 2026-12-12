import uuid

from fastapi.testclient import TestClient

from main import USERS_PATH, _load_users, _save_users, app

client = TestClient(app)


def run_tests() -> None:
    health = client.get("/api/health")
    assert health.status_code == 200

    # Auth tests: demo login, register, duplicate check, /me, logout
    demo_login = client.post(
        "/api/auth/login",
        json={"identifier": "citizen@sambal.in", "password": "sambal123"},
    )
    assert demo_login.status_code == 200
    assert demo_login.json()["user"]["identifier"] == "citizen@sambal.in"

    bad_login = client.post(
        "/api/auth/login",
        json={"identifier": "citizen@sambal.in", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401

    test_email = f"test-{uuid.uuid4().hex[:6]}@sambal.in"
    reg = client.post(
        "/api/auth/register",
        json={
            "full_name": "Priya Verma",
            "identifier": test_email,
            "password": "password123",
            "role": "volunteer",
            "neighbourhood_id": "okhla",
        },
    )
    assert reg.status_code == 201
    token = reg.json()["token"]
    assert reg.json()["user"]["neighbourhood_id"] == "okhla"

    dup = client.post(
        "/api/auth/register",
        json={
            "full_name": "Priya Verma",
            "identifier": test_email,
            "password": "password123",
            "role": "volunteer",
            "neighbourhood_id": "okhla",
        },
    )
    assert dup.status_code == 409

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["user"]["full_name"] == "Priya Verma"

    out = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {token}"})
    assert out.status_code == 200

    # Notify validation tests (zero external network needed)
    bad_topic = client.post(
        "/api/alerts/notify",
        json={"neighbourhood_id": "ito", "topic": "!!!", "message": "Heat alert test"},
    )
    assert bad_topic.status_code == 400

    bad_nb = client.post(
        "/api/alerts/notify",
        json={"neighbourhood_id": "unknown-zone", "topic": "sambal-test", "message": "Heat alert test"},
    )
    assert bad_nb.status_code == 404

    # Clean test user out of users.json so seed stays pristine
    if USERS_PATH.exists():
        _save_users([u for u in _load_users() if u["identifier"] != test_email])

    nbs_res = client.get("/api/neighbourhoods")
    assert nbs_res.status_code == 200
    nbs = nbs_res.json()["neighbourhoods"]
    assert len(nbs) == 5

    nearest = client.get("/api/neighbourhoods/nearest?lat=28.65&lon=77.30")
    assert nearest.status_code == 200
    assert nearest.json()["neighbourhood_id"] == "anand-vihar"

    for nb in nbs:
        for scenario in ("live", "heatwave", "monsoon_flood", "severe_smog"):
            st = client.get(f"/api/neighbourhood/{nb['id']}/status?scenario={scenario}")
            assert st.status_code == 200
            data = st.json()
            assert data["overall_risk"] in ("low", "moderate", "high", "severe")
            assert len(data["actions"]) >= 3

    pb = client.get("/api/alerts/ito/playbook?scenario=severe_smog")
    assert pb.status_code == 200
    assert "phases" in pb.json()["playbook"]

    ask = client.post(
        "/api/assistant/ask",
        json={"neighbourhood_id": "ito", "question": "Should I wear a mask?", "scenario": "severe_smog", "lang": "en"},
    )
    assert ask.status_code == 200
    assert "answer" in ask.json()

    created = client.post(
        "/api/reports",
        json={
            "neighbourhood_id": "ito",
            "report_type": "offer_help",
            "category": "drinking_water_available",
            "note": "Water stall open near ITO",
        },
    )
    assert created.status_code == 201
    report = created.json()["report"]
    assert report["verified"] is False
    assert report["report_type"] == "offer_help"

    verified = client.patch(f"/api/reports/{report['id']}/verify")
    assert verified.status_code == 200
    assert verified.json()["report"]["verified"] is True

    resources = client.get("/api/resources/ito")
    assert resources.status_code == 200
    assert len(resources.json()["helplines"]) >= 5

    print("All Sambal backend tests passed for 5 neighbourhoods and 4 scenarios.")


if __name__ == "__main__":
    run_tests()
