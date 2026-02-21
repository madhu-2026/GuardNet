import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import mybg3 from "../assets/mybg3.png"; 
import profilePic from "../assets/profilePic.jpg";


const Profile = () => {
  const navigate = useNavigate();

  // State for edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("Captain Arjun Singh");
  const [role, setRole] = useState("AI Security Specialist");
  const [bio, setBio] = useState(
    "Working on GuardNet – an AI-driven intrusion and threat detection system for military and urban areas. Passionate about AI, defense technology, and real-time security analytics."
  );

  // ✅ Toggle Edit Mode
  const handleEdit = () => {
    setIsEditing(!isEditing);
  };

  // ✅ Save updated profile
  const handleSave = () => {
    setIsEditing(false);
    alert("Profile updated successfully!");
    // Here you can also save details to backend/localStorage if needed
  };

  // ✅ Logout logic
  const handleLogout = () => {
    localStorage.removeItem("auth_token"); // remove session token
    navigate("/Home"); // redirect to login page
  };

  return (
    <div
      className="profile-container"
      style={{ backgroundImage: `url(${mybg3})` }}
    >
      <div className="profile-card">
        <div className="profile-image">
          <img src={profilePic} alt="User" />
        </div>

        <div className="profile-details">
          {isEditing ? (
            <>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="profile-input"
              />
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="profile-input"
              />
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="profile-textarea"
              />
              <div className="profile-buttons">
                <button className="btn-primary" onClick={handleSave}>
                  Save
                </button>
                <button className="btn-secondary" onClick={handleEdit}>
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="profile-name">{name}</h2>
              <h4 className="profile-role">{role}</h4>
              <p className="profile-bio">{bio}</p>

              <div className="profile-buttons">
                <button className="btn-primary" onClick={handleEdit}>
                  Edit Profile
                </button>
                <button className="btn-secondary" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
