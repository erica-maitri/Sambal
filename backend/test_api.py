from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def run_tests() -> None:
    health = client.get("/api/health")
    assert health.status_code == 200

    nbs_res = client.get("/api/neighbourhoods")
    assert nbs_res.status_code == 200
    nbs = nbs_res.json()["neighbourhoods"]
    assert len(nbs) == 5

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
        json={"neighbourhood_id": "ito", "category": "waterlogging", "note": "Test puddle at ITO"},
    )
    assert created.status_code == 201
    report = created.json()["report"]
    assert report["verified"] is False

    verified = client.patch(f"/api/reports/{report['id']}/verify")
    assert verified.status_code == 200
    assert verified.json()["report"]["verified"] is True

    resources = client.get("/api/resources/ito")
    assert resources.status_code == 200
    assert len(resources.json()["helplines"]) >= 5

    print("All Sambal backend tests passed for 5 neighbourhoods and 4 scenarios.")


if __name__ == "__main__":
    run_tests()
