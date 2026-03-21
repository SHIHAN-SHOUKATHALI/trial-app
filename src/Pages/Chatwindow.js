import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Hash, PlusCircle, Smile, Send, Reply, Edit2, Trash2, Search, Flag,
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import MessageSearch from "./MessageSearch";
import { runBotEngine } from "./BotEngine";
import ReportModal from "./ReportModal";

const statusColors = {
  online: "bg-green-500",
  offline: "bg-red-500",
  idle: "bg-yellow-500",
  invisible: "bg-gray-500",
};

/* ── Typing bounce dots ─────────────────────────────────────────────────────── */
function TypingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 3, marginLeft: 4, verticalAlign: "middle" }}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          style={{
            display: "inline-block",
            width: 5, height: 5,
            borderRadius: "50%",
            background: "#9ca3af",
          }}
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

/* ── Send button ripple ─────────────────────────────────────────────────────── */
function SendButton({ onClick }) {
  const [ripples, setRipples] = useState([]);
  const handleClick = (e) => {
    const id = Date.now();
    setRipples((r) => [...r, id]);
    setTimeout(() => setRipples((r) => r.filter((x) => x !== id)), 600);
    onClick();
  };
  return (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.85 }}
      style={{ position: "relative", overflow: "hidden", background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 6, color: "#dc2626" }}
    >
      <Send size={20} />
      <AnimatePresence>
        {ripples.map((id) => (
          <motion.span
            key={id}
            initial={{ opacity: 0.6, scale: 0 }}
            animate={{ opacity: 0, scale: 3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            style={{
              position: "absolute", inset: 0, margin: "auto",
              width: 20, height: 20, borderRadius: "50%",
              background: "rgba(220,38,38,0.4)", pointerEvents: "none",
            }}
          />
        ))}
      </AnimatePresence>
    </motion.button>
  );
}

/* ── Message variants ────────────────────────────────────────────────────────── */
const msgVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: "spring", stiffness: 280, damping: 22 },
  },
  exit: { opacity: 0, x: -20, transition: { duration: 0.18 } },
};

/* ── Reaction pop variant ────────────────────────────────────────────────────── */
const reactionVariants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1, opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 18 },
  },
};

/* ===========================
   CHAT WINDOW
   =========================== */
export default function ChatWindow({
  activeChannel, activeDM, messages = [],
  sendMessage, editMessage, deleteMessage, reactToMessage,
  replyTarget, setReplyTarget, userProfile, friends = [],
  allMessages, channels,
}) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editInput, setEditInput] = useState("");
  const [pendingFile, setPendingFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [reportTarget, setReportTarget] = useState(null); // { user, messageContent }
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeout = useRef(null);

  /* channel key for cross-fade */
  const channelKey = activeChannel?._id || activeChannel?.id || activeDM?._id || activeDM?.id || "none";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (!activeChannel && !activeDM) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#1a1a1a] text-gray-400">
        Select a channel or friend
      </div>
    );
  }

  const getUserData = (name) =>
    name === userProfile?.username
      ? userProfile
      : friends.find((f) => f.name === name) || { username: name, status: "offline" };

  const handleTyping = (value) => {
    setInput(value);
    setIsTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => setIsTyping(false), 1000);
  };

  const handleSend = () => {
    // If there's a pending file, send it (optionally with a text caption)
    if (pendingFile) {
      if (sendMessage) {
        sendMessage({
          type: "file",
          fileData: pendingFile.fileData,
          fileType: pendingFile.fileType,
          name: pendingFile.name,
          size: pendingFile.size,
          text: input.trim() || pendingFile.name,
        });
      }
      setPendingFile(null);
      setInput("");
      setIsTyping(false);
      return;
    }

    const trimmed = input.trim();
    if (!trimmed) return;
    if (sendMessage) sendMessage(trimmed);
    runBotEngine({ message: { text: trimmed }, channel: activeChannel, sendMessage });
    setInput("");
    setIsTyping(false);
  };

  const fileUploadEnabled = true;
  const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB limit

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      setUploadError(`File is too large! Maximum size is ${(MAX_FILE_SIZE / 1024 / 1024).toFixed(0)}MB.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setUploadError("Failed to read file. Please try again.");
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.onload = (event) => {
      const fileData = event.target?.result;
      if (!fileData) {
        setUploadError("Failed to read file data.");
        return;
      }
      // Stage the file for preview — user confirms by pressing Send
      setPendingFile({
        fileData,
        fileType: file.type,
        name: file.name,
        size: file.size,
      });
    };
    reader.readAsDataURL(file);

    // Reset the native file input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileButtonClick = () => {
    if (!fileUploadEnabled) return;
    fileInputRef.current?.click();
  };

  const cancelPendingFile = () => {
    setPendingFile(null);
    setUploadError("");
  };

  return (
    <div className="flex flex-col flex-1 bg-[#1a1a1a] relative overflow-hidden">
      {/* SEARCH */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
          >
            <MessageSearch
              allMessages={allMessages} channels={channels}
              friends={friends} closeSearch={() => setSearchOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <motion.div
        layout
        className="h-12 flex items-center gap-3 px-4 bg-[#1a1a1a] border-b border-red-600/20 shadow-sm z-10"
      >
        {activeChannel && <Hash size={20} className="text-gray-400" />}
        {activeDM && (
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-xl font-light">@</span>
            <div className="relative">
              {activeDM.avatar
                ? <img src={activeDM.avatar} alt="avatar" className="w-8 h-8 rounded-full" />
                : <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-[10px] font-bold text-white">{(activeDM.username || activeDM.name || "U")[0]}</div>
              }
              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#1a1a1a] ${activeDM.status === "online" ? "bg-green-500" : "bg-gray-500"}`} />
            </div>
          </div>
        )}
        <span className="font-bold text-white">
          {activeDM ? (activeDM.username || activeDM.name) : activeChannel?.name}
        </span>

        {/* Animated search button */}
        <motion.button
          onClick={() => setSearchOpen(true)}
          whileHover={{ scale: 1.15, color: "#fff" }}
          whileTap={{ scale: 0.9 }}
          className="ml-auto text-gray-400 transition"
        >
          <Search size={20} />
        </motion.button>
      </motion.div>

      {/* MESSAGES — cross-fade on channel switch */}
      <AnimatePresence mode="wait">
        <motion.div
          key={channelKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="flex-1 overflow-y-auto px-4 py-4 space-y-2"
        >
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => {
              const authorName = msg.author?.username || msg.user || "Unknown";
              const prev = messages[i - 1];
              const prevAuthor = prev?.author?.username || prev?.user || "";
              const grouped = prev && prevAuthor === authorName;
              const user = getUserData(authorName);
              const msgTime = msg.createdAt
                ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : msg.time;
              const currentId = msg._id || msg.id;
              const isOwn = String(msg.author?._id) === String(userProfile?.id)
                || String(msg.author) === String(userProfile?.id)
                || authorName === userProfile?.username;

              return (
                <motion.div
                  key={msg._id || msg.id}
                  variants={msgVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  className="group flex gap-3"
                >
                  {!grouped ? <Avatar name={authorName} status={user.status} /> : <div className="w-10" />}

                  <div className="flex-1 min-w-0">
                    {!grouped && (
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-white">{authorName}</span>
                        <span className="text-xs text-gray-400">{msgTime}</span>
                      </div>
                    )}

                    {/* REPLY PREVIEW */}
                    {msg.replyTo && (
                      <div className="bg-[#2a2a2a] border-l-2 border-red-600 p-2 mb-1 rounded text-xs text-gray-400">
                        <span className="font-semibold">{msg.replyTo.author?.username}: </span>
                        {msg.replyTo.content || msg.replyTo.text}
                      </div>
                    )}

                    {/* CONTENT */}
                    {editingId === currentId ? (
                      <div className="flex gap-2 mt-1">
                        <input
                          className="flex-1 bg-gray-700 text-white p-1 rounded outline-none"
                          value={editInput}
                          onChange={(e) => setEditInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") { editMessage(currentId, editInput); setEditingId(null); }
                          }}
                        />
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          className="bg-red-600 px-2 rounded text-white text-xs"
                          onClick={() => { editMessage(currentId, editInput); setEditingId(null); }}
                        >Save</motion.button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1 mt-1">
                        {(msg.content || msg.text) && (
                          <motion.p
                            layout
                            className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap"
                          >
                            {msg.content || msg.text}
                          </motion.p>
                        )}

                        {msg.fileData && (
                          <div className="bg-gray-700 p-2 rounded w-fit">
                            {msg.fileType?.startsWith("image/") && (
                              <img src={msg.fileData} alt={msg.fileName || "image"} className="max-w-xs rounded" />
                            )}
                            {msg.fileType?.startsWith("video/") && (
                              <video controls className="max-w-xs rounded"><source src={msg.fileData} type={msg.fileType} /></video>
                            )}
                            {msg.fileType?.startsWith("audio/") && (
                              <audio controls className="w-full"><source src={msg.fileData} type={msg.fileType} /></audio>
                            )}
                            {!msg.fileType?.startsWith("image/") && !msg.fileType?.startsWith("video/") && !msg.fileType?.startsWith("audio/") && (
                              <a href={msg.fileData} download={msg.fileName} className="text-red-500 underline hover:text-red-400">
                                📎 {msg.fileName || "file"}
                                {msg.fileSize != null && !isNaN(msg.fileSize)
                                  ? ` (${(msg.fileSize / 1024 / 1024).toFixed(2)} MB)`
                                  : ""}
                              </a>
                            )}
                            {/* File name label for media */}
                            {(msg.fileType?.startsWith("image/") || msg.fileType?.startsWith("video/") || msg.fileType?.startsWith("audio/")) && (
                              <p className="text-xs text-gray-400 mt-1">
                                📎 {msg.fileName || "file"}
                                {msg.fileSize != null && !isNaN(msg.fileSize)
                                  ? ` · ${(msg.fileSize / 1024 / 1024).toFixed(2)} MB`
                                  : ""}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* REACTIONS — spring pop in */}
                    {msg.reactions && (
                      <motion.div layout className="flex gap-2 mt-1 flex-wrap">
                        <AnimatePresence>
                          {Object.entries(msg.reactions).map(([emoji, count]) => (
                            <motion.button
                              key={emoji}
                              variants={reactionVariants}
                              initial="hidden"
                              animate="visible"
                              exit={{ scale: 0, opacity: 0 }}
                              whileTap={{ scale: 1.4 }}
                              whileHover={{ scale: 1.15 }}
                              className="text-xs bg-[#2a2a2a] px-2 py-0.5 rounded-full text-gray-300 border border-white/10"
                              onClick={() => reactToMessage(currentId, emoji)}
                            >
                              {emoji} {count}
                            </motion.button>
                          ))}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </div>

                  {/* HOVER ACTIONS — visible when parent message row is hovered */}
                  <div className="opacity-0 group-hover:opacity-100 flex gap-2 text-gray-400 ml-auto self-start transition-all duration-150 translate-x-1 group-hover:translate-x-0">
                    <motion.span whileHover={{ scale: 1.2, color: "#fff" }} whileTap={{ scale: 0.85 }}>
                      <Reply size={16} className="cursor-pointer" onClick={() => setReplyTarget(msg)} />
                    </motion.span>

                    {/* Emoji picker */}
                    <div className="relative group/reaction">
                      <motion.span whileHover={{ scale: 1.2, color: "#fff" }} whileTap={{ scale: 0.85 }}>
                        <Smile size={16} className="cursor-pointer" />
                      </motion.span>
                      <div className="absolute bottom-full right-0 bg-[#2a2a2a] p-1.5 rounded-lg shadow-xl flex gap-1.5 hidden group-hover/reaction:flex mb-2 border border-white/10">
                        {["👍", "❤️", "😂", "😮", "😢", "🔥"].map((emoji) => (
                          <motion.button
                            key={emoji}
                            whileHover={{ scale: 1.3 }}
                            whileTap={{ scale: 0.8 }}
                            onClick={() => reactToMessage(currentId, emoji)}
                          >
                            {emoji}
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {isOwn ? (
                      <>
                        {editMessage && (
                          <motion.span whileHover={{ scale: 1.2, color: "#fff" }} whileTap={{ scale: 0.85 }}>
                            <Edit2 size={16} className="cursor-pointer"
                              onClick={() => { setEditingId(currentId); setEditInput(msg.content || msg.text || ""); }}
                            />
                          </motion.span>
                        )}
                        {deleteMessage && (
                          <motion.span whileHover={{ scale: 1.2, color: "#ef4444" }} whileTap={{ scale: 0.85 }}>
                            <Trash2 size={16} className="cursor-pointer" onClick={() => deleteMessage(currentId)} />
                          </motion.span>
                        )}
                      </>
                    ) : (
                      /* Report button — only for other people's messages */
                      <motion.span
                        whileHover={{ scale: 1.2, color: "#f87171" }}
                        whileTap={{ scale: 0.85 }}
                        title="Report message"
                      >
                        <Flag
                          size={15}
                          className="cursor-pointer text-gray-400 hover:text-red-400"
                          onClick={() => setReportTarget({
                            user: { ...(msg.author || {}), username: authorName },
                            messageContent: msg.content || msg.text || "",
                          })}
                        />
                      </motion.span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* TYPING INDICATOR — bouncing dots */}
          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2 text-xs text-gray-400 pl-14"
              >
                <span>{userProfile?.username} is typing</span>
                <TypingDots />
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </motion.div>
      </AnimatePresence>

      {/* REPORT MODAL */}
      {reportTarget && (
        <ReportModal
          targetUser={reportTarget.user}
          messageContent={reportTarget.messageContent}
          onClose={() => setReportTarget(null)}
        />
      )}

      {/* REPLY BAR */}
      <AnimatePresence>
        {replyTarget && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="px-4 py-2 bg-[#2a2a2a] border-t border-red-600/20 flex items-center justify-between text-xs text-gray-400 overflow-hidden"
          >
            <div className="flex gap-2">
              <span>Replying to</span>
              <span className="font-semibold text-white">{replyTarget.author?.username || replyTarget.user}</span>
            </div>
            <motion.button whileHover={{ rotate: 90 }} onClick={() => setReplyTarget(null)} className="hover:text-white transition">✕</motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FILE PREVIEW BAR */}
      <AnimatePresence>
        {uploadError && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="px-4 py-2 bg-red-900/40 border-t border-red-600/30 flex items-center justify-between text-xs text-red-300 overflow-hidden"
          >
            <span>⚠️ {uploadError}</span>
            <motion.button whileHover={{ rotate: 90 }} onClick={() => setUploadError("")} className="hover:text-white ml-2">✕</motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pendingFile && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="px-4 py-2 bg-[#2a2a2a] border-t border-red-600/20 overflow-hidden"
          >
            <div className="flex items-center gap-3">
              {pendingFile.fileType?.startsWith("image/") ? (
                <img src={pendingFile.fileData} alt={pendingFile.name} className="w-14 h-14 object-cover rounded border border-white/10" />
              ) : (
                <div className="w-14 h-14 rounded border border-white/10 bg-gray-700 flex items-center justify-center text-2xl">
                  {pendingFile.fileType?.startsWith("video/") ? "🎬" :
                    pendingFile.fileType?.startsWith("audio/") ? "🎵" : "📎"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate font-medium">{pendingFile.name}</p>
                <p className="text-xs text-gray-400">
                  {pendingFile.fileType || "unknown"} · {(pendingFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <p className="text-xs text-gray-500 mt-0.5">Press Send ↵ to upload, or add a caption below</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.15, color: "#ef4444" }}
                whileTap={{ scale: 0.85 }}
                onClick={cancelPendingFile}
                className="text-gray-400 hover:text-red-400 transition ml-auto flex-shrink-0"
                title="Cancel file upload"
              >✕</motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* INPUT */}
      <div className="px-4 pb-4">
        <motion.div
          layout
          className="flex items-center gap-3 bg-[#2a2a2a] p-2 rounded-xl border border-red-600/20 relative"
          whileFocusWithin={{ borderColor: "rgba(220,38,38,0.5)", boxShadow: "0 0 0 2px rgba(220,38,38,0.08)" }}
          style={{ transition: "border-color 0.2s, box-shadow 0.2s" }}
        >
          <input
            ref={fileInputRef}
            type="file"
            id="fileUpload"
            name="chatFileUpload"
            className="hidden"
            disabled={!fileUploadEnabled}
            onChange={handleFileUpload}
          />
          <motion.span
            whileHover={{ scale: 1.15, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            style={{ cursor: fileUploadEnabled ? "pointer" : "not-allowed", color: pendingFile ? "#dc2626" : "#9ca3af", opacity: fileUploadEnabled ? 1 : 0.5 }}
          >
            <PlusCircle size={20} onClick={handleFileButtonClick} />
          </motion.span>

          <input
            id="chat-message-input"
            ref={inputRef}
            name="chatMessageInput"
            className="flex-1 bg-transparent outline-none text-white placeholder-gray-400 text-sm"
            value={input}
            onChange={(e) => handleTyping(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={pendingFile ? `Add a caption for "${pendingFile.name}" or press Enter to send...` : "Type a message..."}
          />

          {showEmojiPicker && (
            <>
              {/* Invisible overlay to close picker on outside click */}
              <div
                onClick={() => setShowEmojiPicker(false)}
                style={{ position: "fixed", inset: 0, zIndex: 40 }}
              />
              <div style={{ position: "absolute", bottom: "44px", right: 0, zIndex: 50 }}>
                <EmojiPicker
                  theme="dark"
                  lazyLoadEmojis
                  onEmojiClick={(emojiData) => {
                    setInput((prev) => prev + emojiData.emoji);
                    setShowEmojiPicker(false);
                    // Re-focus the input so Enter sends the message immediately
                    setTimeout(() => inputRef.current?.focus(), 50);
                  }}
                />
              </div>
            </>
          )}

          <motion.span
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.85 }}
            style={{ cursor: "pointer", color: showEmojiPicker ? "#dc2626" : "#9ca3af", position: "relative" }}
            onClick={() => setShowEmojiPicker((prev) => !prev)}
          >
            <Smile size={20} />
          </motion.span>

          <SendButton onClick={handleSend} />
        </motion.div>
      </div>

      {reportTarget && (
        <ReportModal
          user={reportTarget.user}
          onClose={() => setReportTarget(null)}
          messageContent={reportTarget.messageContent}
        />
      )}
    </div>
  );
}

/* ========================= */
/* AVATAR COMPONENT          */
/* ========================= */
function Avatar({ name, status, small }) {
  return (
    <div className={`relative ${small ? "w-6 h-6" : "w-10 h-10"} rounded-full bg-red-600 flex items-center justify-center text-white font-semibold flex-shrink-0`}>
      <span aria-label={name}>{name[0]}</span>
      <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#1a1a1a] ${statusColors[status]}`} />
    </div>
  );
}
