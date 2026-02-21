import React from "react";
import { useNavigate } from "react-router-dom";
import { FaTachometerAlt, FaShieldAlt, FaUser } from "react-icons/fa";
import "./Home.css"; // custom styles
import logo from "../assets/logo.jpg"; // <-- add your logo image here


function Home() {
  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem("user"); // remove session if stored
    navigate("/"); // redirect to login page
  };

  return (
    <div className="home-container">
      {/* Header */}
      <div className="home-header">
        <img src={logo} alt="Logo" className="home-logo" />
        <button className="signout-btn" onClick={handleSignOut}>
          Sign Out
        </button>
      </div>

      <h1 className="home-title">AI Threat Detection System</h1>

      <div className="card-grid">
        {/* Dashboard */}
        <div onClick={() => navigate("/Dashboard")} className="card">
          <FaTachometerAlt size={50} className="card-icon dashboard-icon" />
          <h2 className="card-title">Dashboard</h2>
          <p className="card-desc">View AI analysis & reports</p>
        </div>

        {/* Threat Analysis */}
        <div onClick={() => navigate("/MainDashboard")} className="card">
          <FaShieldAlt size={50} className="card-icon analysis-icon" />
          <h2 className="card-title">Analyze Threats</h2>
          <p className="card-desc">Upload images for detection</p>
        </div>

        {/* Profile */}
        <div onClick={() => navigate("/Profile")} className="card">
          <FaUser size={50} className="card-icon profile-icon" />
          <h2 className="card-title">Profile</h2>
          <p className="card-desc">Manage your account</p>
        </div>
      </div>
    </div>
  );
}

export default Home;
