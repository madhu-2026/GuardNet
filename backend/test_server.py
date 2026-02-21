import pytest
import asyncio
from fastapi.testclient import TestClient
from httpx import AsyncClient
from server import app, get_demo_response, ThreatDetectionResult

# ----------- UNIT TESTS -----------

def test_get_demo_response_weapon():
    """Check that 'knife' filename triggers HIGH threat"""
    response = get_demo_response("knife_image.jpg")
    assert response["threat_detected"] is True
    assert response["threat_level"] == "HIGH"
    assert "Weapon" in response["detected_objects"]

def test_get_demo_response_bomb():
    """Check that 'bomb' filename triggers CRITICAL threat"""
    response = get_demo_response("bomb_alert.png")
    assert response["threat_level"] == "CRITICAL"
    assert "Explosive" in response["detected_objects"]

def test_get_demo_response_normal():
    """Check that normal filenames return LOW threat"""
    response = get_demo_response("tree_photo.jpg")
    assert response["threat_detected"] is False
    assert response["threat_level"] == "LOW"

# ----------- INTEGRATION TESTS (FastAPI endpoints) -----------

@pytest.mark.asyncio
async def test_root_endpoint():
    """Root endpoint should return active message"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/api/")
    assert response.status_code == 200
    assert response.json() == {"message": "AI Threat Detection System Active"}

@pytest.mark.asyncio
async def test_analyze_threat_endpoint(tmp_path):
    """Simulate uploading an image file to analyze-threat"""
    # Create a fake image file
    file_path = tmp_path / "knife_test.jpg"
    file_path.write_bytes(b"fake-image-data")

    async with AsyncClient(app=app, base_url="http://test") as ac:
        with open(file_path, "rb") as f:
            files = {"file": ("knife_test.jpg", f, "image/jpeg")}
            response = await ac.post("/api/analyze-threat", files=files)

    assert response.status_code == 200
    data = response.json()
    assert "threat_level" in data
    assert data["threat_detected"] is True

@pytest.mark.asyncio
async def test_analyze_threat_invalid_file():
    """Upload non-image file should return 400"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        files = {"file": ("test.txt", b"data", "text/plain")}
        response = await ac.post("/api/analyze-threat", files=files)
    assert response.status_code == 400
    assert response.json()["detail"] == "Only image files are supported"

@pytest.mark.asyncio
async def test_alert_summary_endpoint(monkeypatch):
    """Mock DB calls for alert summary"""
    async def mock_count_documents(query):
        if query == {}:
            return 10
        elif query == {"threat_detected": True}:
            return 5
        elif query == {"threat_level": "CRITICAL"}:
            return 2

    async def mock_find():
        return [{"timestamp": "2025-10-13T12:00:00"}]

    monkeypatch.setattr("server.db.threat_detections.count_documents", mock_count_documents)
    monkeypatch.setattr("server.db.threat_detections.find", lambda: mock_find())

    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/api/alert-summary")

    assert response.status_code == 200
    data = response.json()
    assert data["total_scans"] == 10
    assert data["critical_threats"] == 2

