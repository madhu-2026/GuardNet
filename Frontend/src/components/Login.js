import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup 
} from "firebase/auth";
import { auth } from "../firebase";
import mybg from "../assets/mybg1.jpg";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const token = await userCredential.user.getIdToken();
      alert("Login successful!");
      onLogin(token);
      navigate("/home");
    } catch (error) {
      console.error("Login error:", error);
      alert(error.message);
    }
  };

  // 🔹 Google login
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const token = await result.user.getIdToken();
      alert("Google Login successful!");
      onLogin(token);
      navigate("/home");
    } catch (error) {
      console.error("Google login error:", error);
      alert(error.message);
    }
  };

  return (
    <div
      style={{
        backgroundImage: `url(${mybg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        height: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(0, 0, 128, 0.8)",
          padding: "30px",
          borderRadius: "12px",
          color: "white",
          width: "320px",
          textAlign: "center",
        }}
      >
        <h2>Login</h2>

        {/* Email/Password Login */}
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "10px",
              margin: "10px 0",
              borderRadius: "6px",
              border: "none",
            }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "10px",
              margin: "10px 0",
              borderRadius: "6px",
              border: "none",
            }}
          />
          <button
            type="submit"
            style={{
              width: "70%",
              padding: "10px",
              marginTop: "15px",
              backgroundColor: "white",
              color: "navy",
              fontWeight: "bold",
              borderRadius: "6px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Login
          </button>
        </form>

        {/* Google Login */}
        <button
          onClick={handleGoogleLogin}
          style={{
            width: "70%",
            padding: "10px",
            marginTop: "10px",
            backgroundColor: "#db4437", // Google Red
            color: "white",
            fontWeight: "bold",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
          }}
        >
          Sign in with Google
        </button>

        <p style={{ marginTop: "15px" }}>
          Don’t have an account?{" "}
          <Link to="/signup" style={{ color: "yellow" }}>
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
