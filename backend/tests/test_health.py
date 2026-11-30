def test_health_live(client):
    response = client.get("/api/v1/health/live")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_health_ready_and_alias(client):
    ready = client.get("/api/v1/health/ready")
    assert ready.status_code == 200
    body = ready.json()
    assert body["status"] == "ok"
    assert body["database"] == "up"

    alias = client.get("/api/v1/health")
    assert alias.status_code == 200
    assert alias.json()["database"] == "up"
