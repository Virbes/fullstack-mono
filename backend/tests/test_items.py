from app.models.item import Item


def test_list_items_empty(client):
    response = client.get("/api/v1/items")
    assert response.status_code == 200
    assert response.json() == []


def test_list_items_with_data(client, db):
    db.add_all(
        [
            Item(name="Teclado", description="75%"),
            Item(name="Monitor", description="27 pulgadas"),
        ]
    )
    db.commit()

    response = client.get("/api/v1/items")
    assert response.status_code == 200
    body = response.json()
    assert len(body) == 2
    assert {row["name"] for row in body} == {"Teclado", "Monitor"}
    assert all("id" in row and "description" in row for row in body)
