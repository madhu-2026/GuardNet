import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from motor.motor_asyncio import AsyncIOMotorClient
from server import app
from io import BytesIO
from PIL import Image

# Reuse the same loop for all async tests
@pytest_asyncio.fixture(scope="session")
def event_loop():
    import asyncio
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture(scope="session")
async def setup_test_db():
    """Create a shared MongoDB test database."""
    test_client = AsyncIOMotorClient("mongodb://localhost:27017")
    test_db = test_client["test_guardnet_db"]

    # Clear test DB before running tests
    await test_db.threat_detections.delete_many({})
    app.state.db = test_db  # store DB reference in FastAPI app
    yield test_db

    # Cleanup after tests
    await test_db.threat_detections.delete_many({})
    test_client.close()


@pytest.mark.asyncio
async def test_analyze_threat_integration(setup_test_db):
    """Test analyze threat endpoint"""
    img = Image.new("RGB", (100, 100), color=(255, 0, 0))
    img_bytes = BytesIO()
    img.save(img_bytes, format="JPEG")
    img_bytes.seek(0)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        files = {"file": ("test_intruder.jpg", img_bytes, "image/jpeg")}
        response = await ac.post("/api/analyze-threat", files=files)

    assert response.status_code == 200
    data = response.json()
    assert "threat_detected" in data
    assert "filename" in data
    assert "threat_level" in data


@pytest.mark.asyncio
async def test_threat_history_integration(setup_test_db):
    """Test threat history endpoint"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.get("/api/threat-history")

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert "filename" in data[0]


@pytest.mark.asyncio
async def test_alert_summary_integration(setup_test_db):
    """Test alert summary endpoint"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.get("/api/alert-summary")

    assert response.status_code == 200
    summary = response.json()
    assert "total_scans" in summary
    assert "threats_detected" in summary
    assert "critical_threats" in summary
