def test_create_and_list(client):
    created = client.post(
        "/api/v1/messages", json={"author": "Francisco", "content": "HolaMundo(print)"}
    )

    assert created.status_code == 201
    body = created.json()
    assert body["id"] == 1
    assert body["author"] == "Francisco"
    assert "created_at" in body

    listed = client.get("/api/v1/messages")
    assert listed.status_code == 200
    assert [m["content"] for m in listed.json()] == ["HolaMundo(print)"]


def test_create_rejects_empty_author(client):
    response = client.post("/api/v1/messages", json={"author": "", "content": "HolaMundo(print)"})
    assert response.status_code == 422


def test_create_rejects_empty_content(client):
    response = client.post("/api/v1/messages", json={"author": "Ana", "content": ""})
    assert response.status_code == 422


def test_list_respects_limit(client):
    for i in range(3):
        assert (
            client.post(
                "/api/v1/messages",
                json={"author": "Ana", "content": f"msg-{i}"},
            ).status_code
            == 201
        )

    response = client.get("/api/v1/messages", params={"limit": 2})
    assert response.status_code == 200
    assert len(response.json()) == 2
