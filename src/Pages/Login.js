import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../utils/api";
import ThreeBackground from "./ThreeBackground";

export default function Login({ setIsLoggedIn, setUserProfile }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      return setError("Please enter email and password");
    }

    if (email.length < 3) {
      return setError("Email must be at least 3 characters");
    }

    if (password.length < 1) {
      return setError("Password cannot be empty");
    }

    try {
      const res = await api.post("/login", { email, password });
      const { token, user } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("isLoggedIn", "true");
      setIsLoggedIn(true);
      if (setUserProfile) setUserProfile(user);
      navigate("/discord");
    } catch (err) {
      console.error("Login error:", err);
      const errorMessage = err?.response?.data?.error || err?.message || "Login failed";
      setError(errorMessage);
    }
  };

  return (
    <div
      style={{
        position: "relative",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0b0c0e",
        overflow: "hidden",
      }}
    >
      {/* ── Three.js animated background ── */}
      <ThreeBackground variant="login" />

      {/* ── Glassmorphic login card with entrance animation ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          duration: 0.8,
          ease: [0.16, 1, 0.3, 1], // Custom cubic-bezier for a premium "springy but smooth" feel
          delay: 0.2
        }}
        style={{ zIndex: 1 }}
      >
        <form
          onSubmit={handleLogin}
          style={{
            position: "relative",
            width: "420px",
            padding: "2.5rem",
            borderRadius: "16px",
            background: "rgba(20, 5, 5, 0.72)",
            backdropFilter: "blur(22px)",
            WebkitBackdropFilter: "blur(22px)",
            border: "1px solid rgba(88, 101, 242, 0.30)",
            boxShadow:
              "0 0 55px rgba(88, 101, 242, 0.12), 0 25px 50px rgba(0,0,0,0.7)",
          }}
        >
          {/* Logo - Centered explicitly with flexbox */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: "spring", stiffness: 200, damping: 20 }}
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "2rem",
              width: "100%"
            }}
          >
            <img
              src="/zyrix-logo-v3.jpg"
              alt="Zyrix Logo"
              style={{
                width: "180px",
                height: "auto",
                filter: "drop-shadow(0 0 25px rgba(220, 38, 38, 0.5))",
                borderRadius: "20px"
              }}
            />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            style={{
              fontSize: "1.6rem",
              fontWeight: 700,
              textAlign: "center",
              marginBottom: "0.4rem",
              color: "#fff",
              letterSpacing: "-0.02em",
            }}
          >
            Welcome back!
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            style={{
              color: "#9ca3af",
              textAlign: "center",
              marginBottom: "1.8rem",
              fontSize: "0.9rem",
            }}
          >
            We're so excited to see you again!
          </motion.p>

          {/* Email */}
          <label
            htmlFor="login-identifier"
            style={{
              display: "block",
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#9ca3af",
              marginBottom: "4px",
            }}
          >
            EMAIL OR USERNAME
          </label>
          <input
            id="login-identifier"
            name="loginIdentifier"
            style={{
              width: "100%",
              background: "rgba(10, 0, 0, 0.6)",
              padding: "12px 14px",
              marginBottom: "1rem",
              borderRadius: "8px",
              color: "#fff",
              border: "1px solid rgba(220,38,38,0.25)",
              outline: "none",
              fontSize: "0.95rem",
              boxSizing: "border-box",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "rgba(220,38,38,0.7)")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(220,38,38,0.25)")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {/* Password */}
          <label
            htmlFor="login-password"
            style={{
              display: "block",
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#9ca3af",
              marginBottom: "4px",
            }}
          >
            PASSWORD
          </label>
          <input
            id="login-password"
            name="loginPassword"
            type="password"
            style={{
              width: "100%",
              background: "rgba(10, 0, 0, 0.6)",
              padding: "12px 14px",
              marginBottom: "0.5rem",
              borderRadius: "8px",
              color: "#fff",
              border: "1px solid rgba(220,38,38,0.25)",
              outline: "none",
              fontSize: "0.95rem",
              boxSizing: "border-box",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "rgba(220,38,38,0.7)")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(220,38,38,0.25)")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                style={{ color: "#f87171", fontSize: "0.85rem", marginBottom: "0.5rem" }}
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Forgot password */}
          <p
            style={{
              fontSize: "0.85rem",
              color: "#dc2626",
              marginBottom: "1.2rem",
              cursor: "pointer",
            }}
          >
            Forgot your password?
          </p>

          {/* Login button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            style={{
              width: "100%",
              background: "linear-gradient(135deg, #dc2626, #991b1b)",
              padding: "13px",
              borderRadius: "8px",
              fontWeight: 700,
              fontSize: "0.95rem",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 0 20px rgba(220,38,38,0.4)",
              transition: "box-shadow 0.2s, background 0.2s",
              letterSpacing: "0.02em",
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "linear-gradient(135deg, #ef4444, #b91c1c)";
              e.target.style.boxShadow = "0 0 32px rgba(220,38,38,0.65)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "linear-gradient(135deg, #dc2626, #991b1b)";
              e.target.style.boxShadow = "0 0 20px rgba(220,38,38,0.4)";
            }}
          >
            Log In
          </motion.button>

          {/* Register link */}
          <p style={{ fontSize: "0.85rem", color: "#6b7280", marginTop: "1rem", textAlign: "center" }}>
            Need an account?{" "}
            <Link
              to="/registration"
              style={{ color: "#dc2626", textDecoration: "none", fontWeight: 600 }}
            >
              Register
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
