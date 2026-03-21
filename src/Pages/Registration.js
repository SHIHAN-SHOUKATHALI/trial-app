import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../utils/api";
import ThreeBackground from "./ThreeBackground";

export default function Registration() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      return setError("Please enter email and password");
    }

    if (!email.includes("@")) {
      return setError("Please enter a valid email");
    }

    if (password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    try {
      await api.post("/register", { email, password });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      const errorMessage = err?.response?.data?.error || err?.message || "Registration failed";
      setError(errorMessage);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div style={{ position: "relative", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0b0c0e", overflow: "hidden" }}>
      <ThreeBackground variant="register" />

      <motion.form
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        onSubmit={handleRegister}
        style={{
          position: "relative", zIndex: 1, width: "420px", padding: "2.5rem", borderRadius: "24px",
          background: "rgba(18, 4, 4, 0.74)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(220, 38, 38, 0.15)", boxShadow: "0 0 55px rgba(220, 38, 38, 0.05), 0 25px 50px rgba(0,0,0,0.7)",
        }}
      >
        {/* Logo - Force centered with flexbox */}
        <motion.div
          variants={itemVariants}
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
              width: "160px",
              height: "auto",
              filter: "drop-shadow(0 0 25px rgba(220, 38, 38, 0.5))",
              borderRadius: "20px"
            }}
          />
        </motion.div>

        <motion.h1 variants={itemVariants} style={{ fontSize: "1.75rem", fontWeight: 800, textAlign: "center", marginBottom: "0.5rem", color: "#fff", letterSpacing: "-0.03em" }}>Create account</motion.h1>
        <motion.p variants={itemVariants} style={{ color: "rgba(156, 163, 175, 0.8)", textAlign: "center", marginBottom: "2rem", fontSize: "0.9rem" }}>Join the future of communication.... </motion.p>

        <motion.div variants={itemVariants} style={{ marginBottom: "1.25rem" }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", color: "rgba(156, 163, 175, 0.6)", marginBottom: "6px", textTransform: "uppercase" }}>Email address</label>
          <input style={{ width: "100%", background: "rgba(0, 0, 0, 0.4)", padding: "14px 16px", borderRadius: "12px", color: "#fff", border: "1px solid rgba(220, 38, 38, 0.15)", outline: "none", fontSize: "0.95rem", transition: "all 0.25s", boxSizing: "border-box" }} value={email} onChange={(e) => setEmail(e.target.value)} />
        </motion.div>

        <motion.div variants={itemVariants} style={{ marginBottom: "2rem" }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", color: "rgba(156, 163, 175, 0.6)", marginBottom: "6px", textTransform: "uppercase" }}>Password</label>
          <input type="password" style={{ width: "100%", background: "rgba(0, 0, 0, 0.4)", padding: "14px 16px", borderRadius: "12px", color: "#fff", border: "1px solid rgba(220, 38, 38, 0.15)", outline: "none", fontSize: "0.95rem", transition: "all 0.25s", boxSizing: "border-box" }} value={password} onChange={(e) => setPassword(e.target.value)} />
        </motion.div>

        <AnimatePresence>
          {error && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ color: "#f87171", fontSize: "0.85rem", marginBottom: "1.25rem", textAlign: "center", fontWeight: 500 }}>⚠️ {error}</motion.p>}
          {success && <motion.p initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ color: "#4ade80", fontSize: "0.85rem", marginBottom: "1.25rem", textAlign: "center", fontWeight: 600 }}>✨ Account created! Redirecting...</motion.p>}
        </AnimatePresence>

        <motion.button variants={itemVariants} type="submit" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} style={{ width: "100%", background: "linear-gradient(135deg, #dc2626, #991b1b)", padding: "14px", borderRadius: "12px", fontWeight: 700, fontSize: "1rem", color: "#fff", border: "none", cursor: "pointer", boxShadow: "0 8px 16px rgba(220, 38, 38, 0.25)", transition: "all 0.2s" }}>Create Account</motion.button>

        <motion.p variants={itemVariants} style={{ fontSize: "0.85rem", color: "rgba(156, 163, 175, 0.6)", marginTop: "1.5rem", textAlign: "center" }}>Already have an account? <span onClick={() => navigate("/login")} style={{ color: "#dc2626", cursor: "pointer", fontWeight: 700, marginLeft: "4px" }}>Log in</span></motion.p>
      </motion.form>
    </div>
  );
}
