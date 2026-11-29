import pytest
from fastapi.testclient import TestClient
from main import app
from database import init_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_database():
    init_db()

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert data["docs_url"] == "/docs"

def test_get_tasks():
    response = client.get("/api/tasks")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1

def test_create_and_delete_task():
    # Create task
    payload = {
        "title": "CI Test Task",
        "description": "Created during CI automated tests",
        "category": "Work",
        "priority": "High"
    }
    create_res = client.post("/api/tasks", json=payload)
    assert create_res.status_code == 201
    task = create_res.json()
    assert task["title"] == payload["title"]
    assert task["completed"] is False
    task_id = task["id"]

    # Toggle task
    toggle_res = client.patch(f"/api/tasks/{task_id}/toggle")
    assert toggle_res.status_code == 200
    assert toggle_res.json()["completed"] is True

    # Delete task
    delete_res = client.delete(f"/api/tasks/{task_id}")
    assert delete_res.status_code == 204

def test_get_stats():
    response = client.get("/api/stats")
    assert response.status_code == 200
    stats = response.json()
    assert "total" in stats
    assert "completed" in stats
    assert "pending" in stats
    assert "completion_rate" in stats
