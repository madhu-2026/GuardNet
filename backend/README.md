# GuardNet Backend


## Quickstart


python -m venv .venv && source .venv/bin/activate # Windows: .venv\Scripts\activate
pip install -r requirements.txt

mk
# (Optional) Download a YOLO model, e.g. yolov8n.pt (Ultralytics hub or local path)
mkkk

uvicorn app.main:app --reload --port 8000


# Test
curl http://localhost:8000/health