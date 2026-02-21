import asyncio
from fastapi import FastAPI, APIRouter, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional
from pathlib import Path
from datetime import datetime
import uuid
import logging
import os
from ultralytics import YOLO
import cv2
import numpy as np

# ---------------------- ENV & DB SETUP ----------------------
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get("DB_NAME", "threat_detection_db")]

# ---------------------- FASTAPI APP ----------------------
app = FastAPI()
api_router = APIRouter(prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------- LOGGER ----------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# ---------------------- MODELS ----------------------
class ThreatDetectionResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    threat_detected: bool
    threat_level: str  # NONE, LOW, MEDIUM, HIGH, CRITICAL
    detected_objects: List[str]
    threat_description: str
    confidence_score: float
    recommendations: List[str]
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class AlertSummary(BaseModel):
    total_scans: int
    threats_detected: int
    critical_threats: int
    latest_scan: Optional[datetime]

# ---------------------- DEMO MODE ----------------------
def get_demo_response(filename: str) -> dict:
    name = filename.lower()

    if "knife" in name or "gun" in name or "weapon" in name:
        return {
            "threat_detected": True,
            "threat_level": "HIGH",
            "detected_objects": ["Weapon"],
            "threat_description": "Potential armed threat detected.",
            "confidence_score": 0.89,
            "recommendations": ["Alert authorities", "Lockdown area"]
        }
    elif "bomb" in name or "explosive" in name or "grenade" in name:
        return {
            "threat_detected": True,
            "threat_level": "CRITICAL",
            "detected_objects": ["Explosive"],
            "threat_description": "Explosive device detected! Critical threat!",
            "confidence_score": 0.95,
            "recommendations": ["Immediate evacuation", "Contact bomb squad"]
        }
    elif "person" in name or "intruder" in name:
        return {
            "threat_detected": True,
            "threat_level": "MEDIUM",
            "detected_objects": ["Unknown Person"],
            "threat_description": "Unauthorized person detected in restricted zone.",
            "confidence_score": 0.78,
            "recommendations": ["Verify identity", "Increase surveillance"]
        }
    else:
        return {
            "threat_detected": False,
            "threat_level": "LOW",
            "detected_objects": ["Unidentified objects"],
            "threat_description": "No significant threat detected.",
            "confidence_score": 0.5,
            "recommendations": ["Keep monitoring"]
        }

async def analyze_image_for_threats(image_data: bytes, filename: str) -> ThreatDetectionResult:
    """Demo keyword-based analysis"""
    try:
        await asyncio.sleep(2)  # simulate delay
        analysis = get_demo_response(filename)
        result = ThreatDetectionResult(
            filename=filename,
            threat_detected=analysis["threat_detected"],
            threat_level=analysis["threat_level"],
            detected_objects=analysis["detected_objects"],
            threat_description=analysis["threat_description"],
            confidence_score=analysis["confidence_score"],
            recommendations=analysis["recommendations"]
        )
        await db.threat_detections.insert_one(result.dict())
        return result
    except Exception as e:
        logger.error(f"Threat analysis failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

# ---------------------- YOLO MODEL ----------------------
yolo_model = YOLO("yolov8n.pt")  # already in backend folder

@app.post("/detect")
async def detect(file: UploadFile = File(...)):
    """Real YOLO-based detection"""
    try:
        contents = await file.read()
        np_arr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        results = yolo_model(img)

        detections = []
        for r in results[0].boxes:
            cls = yolo_model.names[int(r.cls)]
            conf = float(r.conf)

            # Focus only on relevant classes
            if cls in ["person", "knife", "gun"]:
                detections.append({
                    "object": cls,
                    "confidence": round(conf, 3)
                })

        return {"detections": detections}

    except Exception as e:
        logger.error(f"YOLO detection failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ---------------------- API ROUTES (DEMO) ----------------------
@api_router.get("/")
async def root():
    return {"message": "AI Threat Detection System Active"}

@api_router.post("/analyze-threat", response_model=ThreatDetectionResult)
async def analyze_threat(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are supported")
    image_data = await file.read()
    return await analyze_image_for_threats(image_data, file.filename)

@api_router.get("/threat-history", response_model=List[ThreatDetectionResult])
async def get_threat_history(limit: int = 50):
    threats = await db.threat_detections.find().sort("timestamp", -1).limit(limit).to_list(limit)
    return [ThreatDetectionResult(**threat) for threat in threats]

@api_router.get("/alert-summary", response_model=AlertSummary)
async def get_alert_summary():
    total_scans = await db.threat_detections.count_documents({})
    threats_detected = await db.threat_detections.count_documents({"threat_detected": True})
    critical_threats = await db.threat_detections.count_documents({"threat_level": "CRITICAL"})
    latest_scan_doc = await db.threat_detections.find().sort("timestamp", -1).limit(1).to_list(1)
    latest_scan = latest_scan_doc[0]["timestamp"] if latest_scan_doc else None

    return AlertSummary(
        total_scans=total_scans,
        threats_detected=threats_detected,
        critical_threats=critical_threats,
        latest_scan=latest_scan
    )

@api_router.delete("/clear-history")
async def clear_threat_history():
    result = await db.threat_detections.delete_many({})
    return {"message": f"Cleared {result.deleted_count} records"}

# ---------------------- APP ROUTER ----------------------
app.include_router(api_router)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
