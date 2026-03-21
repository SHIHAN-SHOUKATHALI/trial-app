import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../utils/api";

const BOT_NAME = "Helper Bot ";

const rules = [
  { keywords: ["hi", "hello", "hey"], reply: "Hello 👋 How can I help you today?" },
  {
    keywords: ["help"],
    reply: "I can help with:\n• Commands\n• Uploading files\n• Editing messages\n• App usage",
  },
  {
    keywords: ["upload", "file", "photo", "video"],
    reply: "📎 You can upload images, videos, and files up to 50MB using the attachment icon.",
  },
  { keywords: ["edit"], reply: "✏️ Hover on your message → click Edit → modify and save." },
  { keywords: ["delete"], reply: "🗑️ Hover on your message → click Delete to remove it." },
  { keywords: ["who are you"], reply: "I'm a frontend smart bot built into this Zyrix 🚀" },
];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi! I'm your assistant  Type help to get started." },
  ]);
  const [input, setInput] = useState("");
  const [unread, setUnread] = useState(0);
  const [isDraggingBtn, setIsDraggingBtn] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  /* Button position (bottom-right corner initially) */
  const [btnPos, setBtnPos] = useState({
    x: window.innerWidth - 80,
    y: window.innerHeight - 80,
  });

  /* Chat window position (above the button) */
  const [chatPos, setChatPos] = useState({
    x: window.innerWidth - 360,
    y: window.innerHeight - 520,
  });

  /* ── Keep chat positioned relative to button when button is dragged ── */
  const btnDragging = useRef(false);
  const btnOffset = useRef({ x: 0, y: 0 });
  const prevBtnPos = useRef(btnPos);

  /* Scroll to bottom on new message */
  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }, [messages, open]);

  /* ── Button drag handlers ── */
  const handleBtnMouseDown = (e) => {
    btnDragging.current = true;
    setIsDraggingBtn(false); // reset click-detection
    btnOffset.current = { x: e.clientX - btnPos.x, y: e.clientY - btnPos.y };
    prevBtnPos.current = { ...btnPos };
    e.preventDefault();
  };

  useEffect(() => {
    let moved = false;

    const onMove = (e) => {
      if (!btnDragging.current) return;
      moved = true;
      setIsDraggingBtn(true);

      const newX = Math.max(0, Math.min(window.innerWidth - 56, e.clientX - btnOffset.current.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 56, e.clientY - btnOffset.current.y));

      const dx = newX - prevBtnPos.current.x;
      const dy = newY - prevBtnPos.current.y;

      setBtnPos({ x: newX, y: newY });
      setChatPos((prev) => ({
        x: Math.max(0, Math.min(window.innerWidth - 320, prev.x + dx)),
        y: Math.max(0, Math.min(window.innerHeight - 420, prev.y + dy)),
      }));
      prevBtnPos.current = { x: newX, y: newY };
    };

    const onUp = () => {
      if (btnDragging.current) {
        btnDragging.current = false;
        if (!moved) {
          // It was a clean click — toggle open
          setOpen((v) => !v);
        }
        moved = false;
        setTimeout(() => setIsDraggingBtn(false), 10);
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [btnPos, chatPos]); // Dependencies needed for capture

  /* ── Chat header drag ── */
  const chatHeaderDragging = useRef(false);
  const chatHeaderOffset = useRef({ x: 0, y: 0 });

  const handleChatHeaderMouseDown = (e) => {
    if (e.target.closest("button")) return;
    chatHeaderDragging.current = true;
    chatHeaderOffset.current = { x: e.clientX - chatPos.x, y: e.clientY - chatPos.y };
    e.preventDefault();
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!chatHeaderDragging.current) return;
      const newX = Math.max(0, Math.min(window.innerWidth - 320, e.clientX - chatHeaderOffset.current.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 420, e.clientY - chatHeaderOffset.current.y));
      setChatPos({ x: newX, y: newY });
    };
    const onUp = () => { chatHeaderDragging.current = false; };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [chatPos]);

  /* ── Send message ── */
  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await api.post("/chatbot/ask", { message: input });
      const botMsg = { sender: "bot", text: res.data.reply };
      setMessages((prev) => [...prev, botMsg]);
    } catch (e) {
      console.error(e);
      let errorText = "Sorry, I'm having trouble connecting to my brain right now.";

      if (e.code === 'ECONNABORTED') {
        errorText = "The request timed out. My brain is working a bit slowly today!";
      } else if (e.response?.status === 429) {
        errorText = "Too many requests! Please wait about 60 seconds before asking again.";
      } else if (e.response?.data?.error) {
        errorText = e.response.data.error;
      }

      const errorMsg = { sender: "bot", text: `⚠️ ${errorText}` };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
      if (!open) setUnread((u) => u + 1);
    }
  };

  /* ─────────────────────── Styles ─────────────────────────── */
  const S = {
    toggleBtn: {
      position: "fixed",
      left: btnPos.x,
      top: btnPos.y,
      width: "56px",
      height: "56px",
      borderRadius: "50%",
      background: "linear-gradient(135deg, #dc2626, #991b1b)",
      border: "none",
      cursor: isDraggingBtn ? "grabbing" : "grab",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 4px 24px rgba(220,38,38,0.55)",
      zIndex: 9999,
      userSelect: "none",
      outline: "none",
    },
    badge: {
      position: "absolute",
      top: "-4px",
      right: "-4px",
      background: "#ef4444",
      color: "#fff",
      fontSize: "10px",
      fontWeight: "700",
      borderRadius: "50%",
      width: "18px",
      height: "18px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      border: "2px solid #111",
      pointerEvents: "none",
    },
    chatWindow: {
      position: "fixed",
      left: chatPos.x,
      top: chatPos.y,
      width: "320px",
      height: "430px",
      background: "#1a1a1a",
      borderRadius: "16px",
      border: "1px solid rgba(220,38,38,0.35)",
      boxShadow: "0 12px 48px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      zIndex: 9998,
      transformOrigin: "bottom center",
      userSelect: "none",
    },
    header: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "10px 14px",
      background: "rgba(220,38,38,0.12)",
      borderBottom: "1px solid rgba(220,38,38,0.25)",
      cursor: "grab",
    },
    headerTitle: {
      color: "#fff",
      fontWeight: "700",
      fontSize: "14px",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      pointerEvents: "none",
    },
    dragHint: {
      fontSize: "10px",
      color: "rgba(156,163,175,0.6)",
      fontWeight: "400",
      marginLeft: "6px",
    },
    closeBtn: {
      background: "none",
      border: "none",
      cursor: "pointer",
      color: "#9ca3af",
      fontSize: "17px",
      lineHeight: 1,
      padding: "3px 7px",
      borderRadius: "6px",
      transition: "background 0.15s, color 0.15s",
      zIndex: 1,
    },
    messages: {
      flex: 1,
      overflowY: "auto",
      padding: "12px",
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      scrollbarWidth: "none",
    },
    bubble: (sender) => ({
      maxWidth: "85%",
      padding: "8px 12px",
      borderRadius:
        sender === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
      background: sender === "user" ? "linear-gradient(135deg,#dc2626,#b91c1c)" : "#2a2a2a",
      color: "#fff",
      fontSize: "13px",
      lineHeight: "1.55",
      alignSelf: sender === "user" ? "flex-end" : "flex-start",
      border: sender === "user" ? "none" : "1px solid rgba(220,38,38,0.18)",
      whiteSpace: "pre-wrap",
      boxShadow: sender === "user" ? "0 2px 8px rgba(220,38,38,0.3)" : "none",
    }),
    inputRow: {
      display: "flex",
      gap: "8px",
      padding: "10px 12px",
      borderTop: "1px solid rgba(220,38,38,0.18)",
      background: "#161616",
    },
    inputField: {
      flex: 1,
      background: "#2a2a2a",
      border: "1px solid rgba(220,38,38,0.22)",
      borderRadius: "10px",
      padding: "8px 12px",
      color: "#fff",
      fontSize: "13px",
      outline: "none",
      userSelect: "text",
    },
    sendBtn: {
      background: "#dc2626",
      border: "none",
      borderRadius: "10px",
      padding: "0 14px",
      cursor: "pointer",
      color: "#fff",
      fontSize: "16px",
      transition: "background 0.15s",
    },
  };

  return (
    <>
      {/* ── FLOATING TOGGLE BUTTON ── */}
      <div style={{ position: "fixed", left: btnPos.x, top: btnPos.y, zIndex: 9999 }}>
        {/* Glowing Aura when thinking */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.3, 1] }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              style={{
                position: "absolute",
                inset: -6,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(220,38,38,0.4) 0%, transparent 70%)",
                filter: "blur(4px)",
                pointerEvents: "none"
              }}
            />
          )}
        </AnimatePresence>

        <motion.button
          id="chatbot-toggle-btn"
          style={S.toggleBtn}
          onMouseDown={handleBtnMouseDown}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <AnimatePresence mode="wait">
            {open ? (
              <motion.svg
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </motion.svg>
            ) : (
              <motion.svg
                key="open"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </motion.svg>
            )}
          </AnimatePresence>
          {!open && unread > 0 && <span style={S.badge}>{unread}</span>}
        </motion.button>
      </div>

      {/* ── CHAT WINDOW ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="chatbot-window"
            initial={{ opacity: 0, scale: 0.85, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 30 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            style={S.chatWindow}
          >
            {/* HEADER */}
            <div style={S.header} onMouseDown={handleChatHeaderMouseDown}>
              <span style={S.headerTitle}>
                <span style={{ fontSize: "14px", fontWeight: "bold", color: "#dc2626" }}>Zyrix Bot</span>
                {BOT_NAME}
                <span style={S.dragHint}>✥ drag</span>
              </span>
              <button
                style={S.closeBtn}
                onClick={() => setOpen(false)}
                title="Minimise"
              >
                ✕
              </button>
            </div>

            {/* MESSAGES */}
            <div style={S.messages}>
              <AnimatePresence initial={false}>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: msg.sender === "user" ? 20 : -20, y: 10 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    style={S.bubble(msg.sender)}
                  >
                    {msg.text}
                  </motion.div>
                ))}
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={S.bubble("bot")}
                  >
                    <div className="flex gap-1.5 py-1.5 items-center">
                      {[0, 0.2, 0.4].map((delay) => (
                        <motion.span
                          key={delay}
                          animate={{ y: [0, -4, 0] }}
                          transition={{ repeat: Infinity, duration: 0.6, delay }}
                          style={{ width: 6, height: 6, background: "#9ca3af", borderRadius: "50%" }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={bottomRef} />
            </div>

            {/* INPUT */}
            <div style={S.inputRow}>
              <input
                style={S.inputField}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Ask me something..."
              />
              <motion.button
                style={S.sendBtn}
                whileHover={{ scale: 1.05, background: "#b91c1c" }}
                whileTap={{ scale: 0.95 }}
                onClick={sendMessage}
              >
                ➤
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
