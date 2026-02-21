import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Signup from "./components/Signup";
import MainDashboard from "./components/MainDashboard";
import Home from "./components/Home";
import Profile from "./components/Profile";
import Dashboard from "./components/Dashboard";

function App() {
  // ✅ Check if already logged in (auth_token stored in localStorage)
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem("auth_token")
  );

  // ✅ When login is successful
  const handleLogin = (token) => {
    localStorage.setItem("auth_token", token);
    setIsAuthenticated(true);
  };

  // ✅ When logout is clicked
  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <Routes>
        {/* Login Page */}
        <Route path="/" element={<Login onLogin={handleLogin} />} />

        {/* Signup Page */}
        <Route path="/signup" element={<Signup />} />

        {/* Home Page (Protected) */}
        <Route
          path="/home"
          element={
            isAuthenticated ? (
              <Home onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Dashboard Page (Protected) */}
        <Route
          path="/MainDashboard"
          element={
            isAuthenticated ? (
              <MainDashboard />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Profile Page (Protected) */}
        <Route
          path="/Profile"
          element={
            isAuthenticated ? (
              <Profile />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/Dashboard"
          element={
            isAuthenticated ? (
              <Dashboard />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
