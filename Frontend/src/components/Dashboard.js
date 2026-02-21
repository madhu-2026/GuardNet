import React, { useState, useEffect, useRef } from "react";
import "./Dashboard.css";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import videoFile from "../assets/video.mp4";
import alarmSound from "../assets/alarm.mp3"; // 🔔 Add alarm sound in assets folder

const Dashboard = () => {
  const [alerts, setAlerts] = useState([]);
  const [feedUrl] = useState(videoFile);
  const [flash, setFlash] = useState(false); // ⚡ For visual flashing effect

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const alarmRef = useRef(new Audio(alarmSound)); // 🔔 Load alarm sound once

  // 🔹 Send frame to backend for detection
  const handleFrame = async (frameBlob) => {
    const formData = new FormData();
    formData.append("file", frameBlob);

    try {
      const res = await fetch("http://localhost:8001/detect", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      console.log("🔍 Backend response:", data);

      if (data.detections && data.detections.length > 0) {
        // ✅ Add new alert
        setAlerts((prev) => [
          {
            id: Date.now(),
            type: "Threat Detected",
            location: "Sector 7",
            time: new Date().toLocaleTimeString(),
            objects: data.detections,
          },
          ...prev,
        ]);

        // 🔔 Play alarm sound
        const alarm = alarmRef.current;
        alarm.loop = true;
        alarm.volume = 0.7;
        alarm.play().catch((e) => console.log("Audio play blocked:", e));

        // ⚡ Trigger flash effect
        setFlash(true);
        setTimeout(() => setFlash(false), 1000);
      }
    } catch (error) {
      console.error("Detection error:", error);
    }
  };

  // 🔹 Capture frame every 3 sec & send
  useEffect(() => {
    const interval = setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas) {
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
          if (blob) handleFrame(blob);
        }, "image/jpeg");
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // 🧠 Stop alarm if no active alerts
  useEffect(() => {
    const alarm = alarmRef.current;
    if (alerts.length === 0) {
      alarm.pause();
      alarm.currentTime = 0;
    }
  }, [alerts]);

  return (
    <div className={`dashboard-c ${flash ? "flash-alert" : ""}`}>
      {/* Left Side - Live Feed */}
      <div className="dashboard-feed">
        <h2 className="section-title">🎥 Live Surveillance Feed</h2>
        <video
          ref={videoRef}
          src={feedUrl}
          autoPlay
          loop
          muted
          controls
          className="video-feed"
        />
        {/* Hidden canvas */}
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          style={{ display: "none" }}
        />
      </div>

      {/* Right Side - AI Threat Alerts */}
      <div className="dashboard-alerts">
        <h2 className="section-title">🚨 AI Threat Alerts</h2>
        {alerts.length === 0 ? (
          <p className="no-alerts">
            <ShieldCheck size={20} color="green" /> All Clear – No Threats
            Detected
          </p>
        ) : (
          <ul className="alert-list">
            {alerts.map((alert) => (
              <li key={alert.id} className="alert-item">
                <AlertTriangle size={20} color="red" />
                <div>
                  <strong>{alert.type}</strong> detected at{" "}
                  <span className="alert-location">{alert.location}</span>
                  <br />
                  <span className="alert-time">⏱ {alert.time}</span>
                  {alert.objects && (
                    <div>
                      🔎 Objects:{" "}
                      {alert.objects.map((obj, i) => (
                        <span key={i}>
                          {obj.object} ({(obj.confidence * 100).toFixed(1)}%)
                          {i < alert.objects.length - 1 ? ", " : ""}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
