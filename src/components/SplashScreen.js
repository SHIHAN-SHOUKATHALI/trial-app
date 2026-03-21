import { motion } from "framer-motion";

export default function SplashScreen() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
                position: "fixed",
                inset: 0,
                background: "#0b0c0e",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 10000,
            }}
        >
            <div style={{ position: "relative" }}>
                {/* Pulsing Outer Glow */}
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    style={{
                        position: "absolute",
                        inset: -40,
                        borderRadius: "50%",
                        background: "radial-gradient(circle, rgba(220,38,38,0.2) 0%, transparent 70%)",
                        filter: "blur(20px)",
                    }}
                />

                {/* Premium Cursive Brand Logo */}
                <motion.div
                    initial={{ y: 20, opacity: 0, scale: 0.8 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "10px",
                    }}
                >
                    <motion.h1
                        animate={{
                            textShadow: [
                                "0 0 10px rgba(220, 38, 38, 0.4)",
                                "0 0 25px rgba(220, 38, 38, 0.7)",
                                "0 0 10px rgba(220, 38, 38, 0.4)"
                            ]
                        }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        style={{
                            fontSize: "5.5rem",
                            fontFamily: "Inter, system-ui, sans-serif",
                            fontWeight: 900,
                            textTransform: "uppercase",
                            background: "linear-gradient(to right, #fff, #dc2626)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            letterSpacing: "-0.05em",
                            margin: 0,
                            filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.5))"
                        }}
                    >
                        Zyrix
                    </motion.h1>
                </motion.div>

                {/* Loading Progress Bar */}
                <div style={{
                    width: "140px",
                    height: "3px",
                    background: "rgba(255,255,255,0.05)",
                    borderRadius: "10px",
                    marginTop: "20px",
                    overflow: "hidden",
                    position: "relative"
                }}>
                    <motion.div
                        animate={{
                            x: ["-100%", "100%"],
                        }}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        style={{
                            position: "absolute",
                            inset: 0,
                            background: "linear-gradient(90deg, transparent, #dc2626, transparent)",
                            width: "50%",
                        }}
                    />
                </div>
            </div>
        </motion.div>
    );
}
