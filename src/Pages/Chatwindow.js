import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Hash,
  PlusCircle,
  Smile,
  Send,
  Heart,
  Reply,
  Edit2,
  Trash2,
  MicOff,
  Headphones,
  Search,
} from "lucide-react";
import MessageSearch from "./MessageSearch";
import { runBotEngine } from "./BotEngine"; // 🔥 Bot Engine Import

/* ========================= */
/* MOCK VOICE USERS */
/* ========================= */
const voiceUsers = [
  { id: 1, name: "Admin", muted: false, deafened: false, status: "online", speaking: true },
  { id: 2, name: "DJ", muted: true, deafened: false, status: "idle", speaking: false },
  { id: 3, name: "Shiahn", muted: false, deafened: true, status: "online", speaking: true },
];

const statusColors = {
  online: "bg-green-500",
  offline: "bg-red-500",
  idle: "bg-yellow-500",
  invisible: "bg-gray-500",
};

/* ========================= */
/* CHAT WINDOW */
/* ========================= */
export default function ChatWindow({
  activeChannel,
  activeDM,
  messages = [],
  sendMessage,
  editMessage,
  deleteMessage,
  userProfile,
  friends = [],
  allMessages,
  channels,
}) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editInput, setEditInput] = useState("");
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  /* AUTO SCROLL */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (!activeChannel && !activeDM) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#36393f] text-gray-400">
        Select a channel or friend
      </div>
    );
  }

  const getUserData = (name) =>
    name === userProfile?.username
      ? userProfile
      : friends.find((f) => f.name === name) || { username: name, status: "offline" };

  /* ========================= */
  /* TYPING HANDLER */
  /* ========================= */
  const handleTyping = (value) => {
    setInput(value);
    setIsTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => setIsTyping(false), 1000);
  };

  /* ========================= */
  /* SEND MESSAGE */
  /* ========================= */
  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    // Send user message
    if (sendMessage)
      sendMessage({
        id: Date.now(),
        user: userProfile.username,
        text: trimmed,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        reactions: {},
      });

    // Run Bot Engine
    runBotEngine({
      message: { text: trimmed },
      channel: activeChannel,
      sendMessage: sendMessage,
    });

    setInput("");
    setIsTyping(false);
  };

  /* ========================= */
  /* FILE UPLOAD */
  /* ========================= */
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      alert("File size exceeds 50MB!");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (sendMessage)
        sendMessage({
          type: "file",
          fileData: reader.result,
          fileType: file.type,
          name: file.name,
          size: file.size,
          user: userProfile.username,
          id: Date.now(),
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          reactions: {},
        });
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  return (
    <div className="flex flex-col flex-1 bg-[#36393f] relative">
      {/* SEARCH */}
      {searchOpen && (
        <MessageSearch
          allMessages={allMessages}
          channels={channels}
          friends={friends}
          closeSearch={() => setSearchOpen(false)}
        />
      )}

      {/* HEADER */}
      <div className="h-12 flex items-center gap-2 px-4 bg-[#2f3136] border-b border-black/30">
        {activeChannel && <Hash size={18} className="text-gray-400" />}
        <span className="font-semibold text-white">
          {activeDM ? activeDM.name : `# ${activeChannel?.name}`}
        </span>
        <button onClick={() => setSearchOpen(true)} className="ml-auto">
          <Search size={18} />
        </button>
      </div>

      {/* MESSAGES */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg, i) => {
          const prev = messages[i - 1];
          const grouped = prev && prev.user === msg.user;
          const user = getUserData(msg.user);

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="group flex gap-3"
            >
              {!grouped ? <Avatar name={msg.user} status={user.status} /> : <div className="w-10" />}

              <div className="flex-1">
                {!grouped && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white">{msg.user}</span>
                    <span className="text-xs text-gray-400">{msg.time}</span>
                  </div>
                )}

                {/* MESSAGE CONTENT */}
                {editingId === msg.id ? (
                  <div className="flex gap-2 mt-1">
                    <input
                      className="flex-1 bg-gray-700 text-white p-1 rounded"
                      value={editInput}
                      onChange={(e) => setEditInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          editMessage(msg.id, editInput);
                          setEditingId(null);
                        }
                      }}
                    />
                    <button
                      className="bg-indigo-500 px-2 rounded text-white"
                      onClick={() => {
                        editMessage(msg.id, editInput);
                        setEditingId(null);
                      }}
                    >
                      Save
                    </button>
                  </div>
                ) : msg.type === "file" ? (
                  <div className="bg-gray-700 p-2 rounded mt-1">
                    {msg.fileType.startsWith("image/") && (
                      <img src={msg.fileData} alt={msg.name} className="max-w-xs rounded" />
                    )}
                    {msg.fileType.startsWith("video/") && (
                      <video controls className="max-w-xs rounded">
                        <source src={msg.fileData} type={msg.fileType} />
                      </video>
                    )}
                    {!msg.fileType.startsWith("image/") &&
                      !msg.fileType.startsWith("video/") && (
                        <a
                          href={msg.fileData}
                          download={msg.name}
                          className="text-indigo-400 underline"
                        >
                          {msg.name} ({(msg.size / 1024 / 1024).toFixed(2)} MB)
                        </a>
                      )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap mt-1">
                    {msg.text}
                  </p>
                )}

                {/* REACTIONS */}
                {msg.reactions && (
                  <div className="flex gap-2 mt-1 flex-wrap">
                    {Object.entries(msg.reactions).map(([emoji, count]) => (
                      <motion.button
                        key={emoji}
                        whileTap={{ scale: 1.5 }}
                        className="text-xs bg-[#40444b] px-2 py-0.5 rounded"
                      >
                        {emoji} {count}
                      </motion.button>
                    ))}
                  </div>
                )}

                {/* READ RECEIPT */}
                {msg.user === userProfile?.username && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-gray-400">
                    ✓ Seen
                  </motion.span>
                )}
              </div>

              {/* ACTIONS */}
              <div className="opacity-0 group-hover:opacity-100 flex gap-2 text-gray-400">
                <Reply size={16} className="cursor-pointer" />
                <Heart size={16} className="cursor-pointer" />
                {msg.user === userProfile?.username && (
                  <>
                    {editMessage && (
                      <Edit2
                        size={16}
                        className="cursor-pointer"
                        onClick={() => {
                          setEditingId(msg.id);
                          setEditInput(msg.text || "");
                        }}
                      />
                    )}
                    {deleteMessage && (
                      <Trash2 size={16} className="cursor-pointer" onClick={() => deleteMessage(msg.id)} />
                    )}
                  </>
                )}
              </div>
            </motion.div>
          );
        })}

        {/* TYPING INDICATOR */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs text-gray-400"
            >
              {userProfile?.username} is typing
              <motion.span
                animate={{ opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                ...
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT */}
      <div className="px-4 pb-4">
        <div className="flex items-center gap-3 bg-[#40444b] p-2 rounded relative">
          {/* File Input */}
          <input
            type="file"
            id="fileUpload"
            className="hidden"
            onChange={handleFileUpload}
          />
          <PlusCircle
            className="cursor-pointer"
            onClick={() => document.getElementById("fileUpload").click()}
          />
          <input
            className="flex-1 bg-transparent outline-none text-white placeholder-gray-400"
            value={input}
            onChange={(e) => handleTyping(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message"
          />
          <Smile className="cursor-pointer" onClick={() => alert("Emoji picker here")} />
          <Send onClick={handleSend} className="cursor-pointer" />
        </div>
      </div>

      {/* VOICE PANEL */}
      <VoicePanel />
    </div>
  );
}

/* ========================= */
/* VOICE PANEL */
/* ========================= */
function VoicePanel() {
  return (
    <div className="bg-[#2f3136] border-t border-black/30 p-3">
      {voiceUsers.map((u) => (
        <motion.div
          key={u.id}
          animate={u.speaking ? { boxShadow: "0 0 12px #6471ffff" } : { boxShadow: "none" }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          className="flex items-center gap-2 p-1 rounded"
        >
          <Avatar name={u.name} status={u.status} small />
          <span className="text-sm">{u.name}</span>
          {u.muted && <MicOff size={14} className="ml-auto" />}
          {u.deafened && <Headphones size={14} />}
        </motion.div>
      ))}
    </div>
  );
}

/* ========================= */
/* AVATAR COMPONENT */
/* ========================= */
function Avatar({ name, status, small }) {
  return (
    <div
      className={`relative ${small ? "w-6 h-6" : "w-10 h-10"} rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold`}
    >
      <span aria-label={name}>{name[0]}</span>
      <span
        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#36393f] ${statusColors[status]}`}
      />
    </div>
  );
}
