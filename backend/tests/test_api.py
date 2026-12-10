from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "ok"
        assert body["model_loaded"] is True


def test_zones_endpoint():
    with TestClient(app) as client:
        res = client.get("/api/v1/zones?hubs_only=true")
        assert res.status_code == 200
        body = res.json()
        assert body["count"] >= 30
        all_res = client.get("/api/v1/zones")
        assert all_res.status_code == 200
        assert all_res.json()["count"] == 263


def test_predict_single_valid():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/predict",
            json={
                "pickup": "2026-08-15T08:30:00",
                "pu": 161,
                "du": 132,
                "handoff_buffer_min": 5.0,
            },
        )
        assert res.status_code == 200
        body = res.json()
        assert body["transit_eta_minutes"] > 0
        assert abs(body["total_eta_minutes"] - (body["transit_eta_minutes"] + 5.0)) < 1e-2
        assert body["origin"]["id"] == 161
        assert body["destination"]["id"] == 132


def test_predict_rejects_post_trip_leakage_field():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/predict",
            json={
                "pickup": "2026-08-15T08:30:00",
                "pu": 161,
                "du": 230,
                "trip_distance": 4.2,
            },
        )
        assert res.status_code == 422


def test_predict_rejects_invalid_zone_and_timezone():
    with TestClient(app) as client:
        bad_zone = client.post(
            "/api/v1/predict",
            json={"pickup": "2026-08-15T08:30:00", "pu": 0, "du": 230},
        )
        assert bad_zone.status_code == 422

        bad_tz = client.post(
            "/api/v1/predict",
            json={"pickup": "2026-08-15T08:30:00+00:00", "pu": 161, "du": 230},
        )
        assert bad_tz.status_code == 422


def test_hourly_profile_and_batch():
    with TestClient(app) as client:
        prof = client.post(
            "/api/v1/predict/profile",
            json={"date": "2026-08-15", "pu": 161, "du": 132, "handoff_buffer_min": 4.0},
        )
        assert prof.status_code == 200
        pbody = prof.json()
        assert len(pbody["points"]) == 24
        assert pbody["peak_penalty_minutes"] >= 0

        batch = client.post(
            "/api/v1/predict/batch",
            json={
                "items": [
                    {"pickup": "2026-08-15T08:30:00", "pu": 161, "du": 230},
                    {"pickup": "2026-08-15T17:30:00", "pu": 87, "du": 255},
                ]
            },
        )
        assert batch.status_code == 200
        assert batch.json()["count"] == 2


def test_analytics_overview():
    with TestClient(app) as client:
        res = client.get("/api/v1/analytics/overview")
        assert res.status_code == 200
        body = res.json()
        assert "validation_results" in body
        assert "test_metrics" in body
