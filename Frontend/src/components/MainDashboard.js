import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./MainDashboard.css";
import { Link } from "react-router-dom";
import ChatbotWidget from "./ChatbotWidget";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import {Badge}  from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Upload,
  Shield,
  AlertTriangle,
  Camera,
  Activity,
  Eye,
  Zap,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// 🔹 Threat level badge
const ThreatLevelBadge = ({ level }) => {
  const levelClass = {
    NONE: 'badge-none',
    LOW: 'badge-low',
    MEDIUM: 'badge-medium',
    HIGH: 'badge-high',
    CRITICAL: 'badge-critical'
  }[level] || 'badge-low';

  return (
    <span className={`badge ${levelClass}`}>
      {level}
    </span>
  );
};
const UploadZone = ({ onUpload, isAnalyzing }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter((file) =>
        file.type.startsWith("image/")
      );
      if (imageFiles.length > 0) {
        onUpload(imageFiles[0]);
      }
    },
    [onUpload]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      onUpload(file);
    }
  };

  return (
    <div
      className={`upload-box ${
        isAnalyzing
          ? "dragover"
          : ""
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <div className="upload-container">
        <div className="upload-icon">
          <Upload className="w-8 h-8 text-blue-600" />
        </div>

        <div>
          <h3 className="upload-title">
            Upload Image for Threat Analysis
          </h3>
          <p className="upload-subtext">
            Drag and drop an image or click to select
          </p>
           
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="file-upload"
            disabled={isAnalyzing}
          />

          <Button
            onClick={() => document.getElementById("file-upload").click()}
            disabled={isAnalyzing}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            {isAnalyzing ? (
              <>
                <Activity className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Camera className="w-4 h-4 mr-2" />
                Select Image
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
    
    
  );
};

// 🔹 Threat result card
const ThreatResult = ({ result }) => {
  if (!result) return null;
  const isHighThreat = ["HIGH", "CRITICAL"].includes(result.threat_level);

  return (
    <Card
      className={`border-l-4 ${
        isHighThreat ? "border-l-red-500 bg-red-50" : "border-l-green-500 bg-green-50"
      }`}
    >
      {/* Header */}
      <CardHeader className="card-header">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Shield
              className={`w-5 h-5 ${
                isHighThreat ? "text-red-600" : "text-green-600"
              }`}
            />
            <span>Analysis Result</span>
          </CardTitle>
          <ThreatLevelBadge level={result.threat_level} />
        </div>
      </CardHeader>

      {/* Content */}
      <CardContent className="space-y-4">
        {/* Confidence Score */}
        <div className="text">
          <span className="text">Confidence Score</span><br></br>
          <span className="text">
            {Math.round(result.confidence_score * 100)}%
          </span>
        </div>
        

        {/* Detected Objects */}
        {result.detected_objects.length > 0 && (
          <div>
            <br></br>
            <h4 className="text">Detected Objects</h4>
            <br></br>
            <div className="flex flex-wrap gap-2">
              {result.detected_objects.map((obj, idx) => (
                <Badge key={idx} variant="secondary" className="badge">
                  {obj}
                </Badge>
              ))}
            </div>
          </div>
        )}
        <br></br>
        {/* Threat Assessment */}
        <div>
          <h4 className="text">Threat Assessment</h4>
          <br></br>
          <p className="threat-box">{result.threat_description}</p>
        </div>

        {/* Recommendations */}
        {result.recommendations.length > 0 && (
          <div className="recommendations">
            <h4 className="text">Recommendations</h4>
            <ul>
              {result.recommendations.map((rec, idx) => (
                <li key={idx}>
                  <span>•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// 🔹 Main Dashboard Page
export default function MainDashboard() {
  const navigate = useNavigate()
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [alertSummary, setAlertSummary] = useState({
    total_scans: 0,
    threats_detected: 0,
    critical_threats: 0,
    latest_scan: null,
  });
  const [threatHistory, setThreatHistory] = useState([]);
  const [error, setError] = useState(null);
  

  const fetchData = async () => {
    try {
      const [summaryRes, historyRes] = await Promise.all([
        axios.get(`${API}/alert-summary`),
        axios.get(`${API}/threat-history?limit=10`),
      ]);
      setAlertSummary(summaryRes.data);
      setThreatHistory(historyRes.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleImageUpload = async (file) => {
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(`${API}/analyze-threat`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setAnalysisResult(response.data);
      await fetchData(); // Refresh dashboard
    } catch (err) {
      console.error("Analysis error:", err);
      setError(
        err.response?.data?.detail || "Analysis failed. Please try again."
      );
    } finally {
      setIsAnalyzing(false);
    }
    
  };

  return (
     <div className="dashboard-container">
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center mr-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div className="header-container">
              <h1 className="header-title">
                AI Threat Detection System
              </h1>
              <p className="header-subtitle">
                Advanced intrusion detection powered by artificial intelligence
              </p>
            </div>
          </div>

        </div>

        {/* Main Content */}
        <Tabs defaultValue="analyze" className="w-full"> 
          <TabsList className="tabs-list">
             <TabsTrigger value="analyze" className="tabs-trigger"> 
              <Camera className="w-4 h-4" /> 
              <span>Analyze Threats</span>
               </TabsTrigger> <TabsTrigger value="dashboard" className="tabs-trigger"> 
                <Activity className="w-4 h-4" /> <span>Dashboard</span> 
                </TabsTrigger> 
                </TabsList>

          <TabsContent value="analyze" className="space-y-8"> 
            <UploadZone onUpload={handleImageUpload} isAnalyzing={isAnalyzing} /> 
            {error && ( <Alert className="border-red-200 bg-red-50"> <AlertTriangle className="h-4 w-4 text-red-600" /> 
            <AlertDescription className="text-red-800"> {error} </AlertDescription> </Alert> )} 
            <ThreatResult result={analysisResult} /> </TabsContent>
          
          <TabsContent value="dashboard">
  <       div className="dashboard-container">
    
    {/* Summary cards */}
    <div className="dashboard-summary">
      <Card className="summary-card total-scans">
        <CardContent className="summary-content">
          <Eye className="icon" />
          <div>
            <p className="summary-value">{alertSummary.total_scans}</p>
            <p className="summary-label">Total Scans</p>
          </div>
        </CardContent>
      </Card>
       <Card className="summary-card threats-detected">
    <CardContent className="summary-content">
      <AlertTriangle className="icon" />
      <div>
        <p className="summary-value">{alertSummary.threats_detected}</p>
        <p className="summary-label">Threats Detected</p>
      </div>
    </CardContent>
  </Card>

  <Card className="summary-card critical-threats">
    <CardContent className="summary-content">
      <Zap className="icon" />
      <div>
        <p className="summary-value">{alertSummary.critical_threats}</p>
        <p className="summary-label">Critical Threats</p>
      </div>
    </CardContent>
  </Card>

  <Card className="summary-card system-status">
    <CardContent className="summary-content">
      <Activity className="icon" />
      <div>
        <p className="summary-value">
          {alertSummary.latest_scan ? "Active" : "Inactive"}
        </p>
        <p className="summary-label">System Status</p>
      </div>
    </CardContent>
  </Card>
</div>

    {/* Threat history */}
    <Card className="threat-history-card">
      <CardHeader>
        <CardTitle>Recent Threat History</CardTitle>
      </CardHeader>
      <CardContent>
        {threatHistory.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No threat analyses yet
          </p>
        ) : (
          <div className="threat-history-list">
            {threatHistory.slice(0, 5).map((item) => (
              <div key={item.id} className="threat-history-item">
                <p className="font-medium">{item.filename}</p>
                <p className="text-sm text-gray-600">
                  {new Date(item.timestamp).toLocaleString()}
                </p>
                <ThreatLevelBadge level={item.threat_level} />
              </div>
            ))}
          </div>
        )}
          </CardContent>
          </Card>
        </div>
        </TabsContent>

        </Tabs>
      </div>
    </div>
    <ChatbotWidget />
    </div>
    
  );
}
