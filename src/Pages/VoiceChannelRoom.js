import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Headphones,
  Phone,
  Settings,
  Volume2,
} from "lucide-react";
import VoiceConnection from "../utils/VoiceConnection";

export default function VoiceChannelRoom({
  voiceChannel,
  userProfile,
  onLeave,
  connectedUsers = [],
  socket,
}) {
  const navigate = useNavigate();
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [volume, setVolume] = useState(100);
  const [connectedVoiceUsers, setConnectedVoiceUsers] = useState([]);
  const voiceConnectionRef = useRef(null);
  const audioRefsRef = useRef({});
  const mutedRef = useRef(isMuted);
  const deafenedRef = useRef(isDeafened);
  const volumeRef = useRef(volume);
  const voiceChannelId = voiceChannel?._id || voiceChannel?.id;
  const userId = userProfile?.id;
  const userName = userProfile?.username;

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    deafenedRef.current = isDeafened;
  }, [isDeafened]);

  // Initialize voice connection
  useEffect(() => {
    if (!voiceChannelId || !userId || !socket) return;

    const voiceConnection = new VoiceConnection(
      userId,
      userName,
      voiceChannelId,
      socket,
      mutedRef.current,
      deafenedRef.current
    );
    voiceConnectionRef.current = voiceConnection;

    voiceConnection.on("ready", () => {
      // Voice connection ready
    });

    voiceConnection.on("stream", ({ peerId, stream, userInfo }) => {
      setConnectedVoiceUsers((prev) => {
        const exists = prev.find((u) => u.socketId === peerId);
        if (!exists) {
          return [...prev, { socketId: peerId, ...userInfo, muted: false, deafened: false }];
        }
        return prev;
      });

      // Create audio element for the stream
      if (!audioRefsRef.current[peerId]) {
        const audio = document.createElement("audio");
        audio.autoplay = true;
        audio.playsinline = true;
        audio.srcObject = stream;
        audio.muted = deafenedRef.current;
        audio.volume = volumeRef.current / 100;
        audioRefsRef.current[peerId] = audio;
      }
    });

    voiceConnection.on("user-joined", ({ socketId, userId, userName }) => {
      setConnectedVoiceUsers((prev) => {
        const exists = prev.find((u) => u.socketId === socketId);
        if (!exists) {
          return [...prev, { socketId, userId, userName, muted: false, deafened: false }];
        }
        return prev;
      });
    });

    voiceConnection.on("user-left", ({ userId }) => {
      setConnectedVoiceUsers((prev) => prev.filter((u) => u.socketId !== userId));
      if (audioRefsRef.current[userId]) {
        delete audioRefsRef.current[userId];
      }
    });

    voiceConnection.on("user-muted", ({ userId, muted }) => {
      setConnectedVoiceUsers((prev) =>
        prev.map((u) => (u.socketId === userId ? { ...u, muted } : u))
      );
    });

    voiceConnection.on("user-deafened", ({ userId, deafened }) => {
      setConnectedVoiceUsers((prev) =>
        prev.map((u) => (u.socketId === userId ? { ...u, deafened } : u))
      );
    });

    voiceConnection.on("error", (error) => {
      console.error("Voice connection error:", error);
      alert("Failed to join voice channel: " + error.message);
    });

    voiceConnection.join();

    return () => {
      voiceConnection.leave();
      // Cleanup all audio elements
      Object.values(audioRefsRef.current).forEach((audio) => {
        audio.pause();
        audio.srcObject = null;
        audio.remove();
      });
      audioRefsRef.current = {};
    };
  }, [voiceChannelId, userId, userName, socket]);

  // Handle Deafen (Mute all remote audio elements)
  useEffect(() => {
    Object.values(audioRefsRef.current).forEach((audio) => {
      audio.muted = isDeafened;
    });
  }, [isDeafened]);

  // Handle Volume change
  useEffect(() => {
    volumeRef.current = volume;
    Object.values(audioRefsRef.current).forEach((audio) => {
      audio.volume = volume / 100;
    });
  }, [volume]);

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    voiceConnectionRef.current?.setMuted(!isMuted);
  };

  const handleToggleDeafen = () => {
    setIsDeafened(!isDeafened);
    voiceConnectionRef.current?.setDeafened(!isDeafened);
  };

  const handleLeave = () => {
    voiceConnectionRef.current?.leave();
    onLeave();
  };

  if (!voiceChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#1a1a1a] text-gray-400">
        <p>Select a voice channel to join</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 bg-[#1a1a1a]">
      {/* VOICE CHANNEL HEADER */}
      <div className="h-16 flex items-center justify-between px-6 bg-[#1a1a1a] border-b border-red-600/20">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
          <div>
            <p className="text-sm text-gray-400">VOICE CHANNEL</p>
            <h2 className="text-lg font-semibold text-white">{voiceChannel.name}</h2>
          </div>
        </div>
        <div className="text-sm text-gray-400">
          {connectedVoiceUsers.length + 1} connected
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* CONNECTED USERS GRID */}
        <div className="flex-1 p-6 overflow-y-auto min-h-0">
          <div className="grid grid-cols-2 gap-4 auto-rows-max">
            <AnimatePresence>
              {connectedVoiceUsers.map((user) => (
                <motion.div
                  key={user.socketId}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-[#2a2a2a] rounded-lg p-4 flex flex-col items-center border border-red-600/20"
                >
                  {/* User Avatar */}
                  <div
                    className={`w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold text-white mb-3 ring-2 ${!user.muted
                      ? "ring-green-500"
                      : "ring-gray-600"
                      }`}
                  >
                    {(user.userName || user.name || "U")[0].toUpperCase()}
                  </div>

                  {/* User Name */}
                  <h3 className="text-white font-semibold text-center break-words">
                    {user.userName || user.name || "Unknown"}
                  </h3>

                  {/* Status */}
                  <p className="text-xs text-gray-400 mt-1">
                    {!user.muted ? "🎤 Connected" : "🔇 Muted"}
                  </p>

                  {/* User Controls */}
                  <div className="flex gap-2 mt-3">
                    {user.muted && (
                      <div className="bg-red-600/30 p-1 rounded">
                        <MicOff size={14} className="text-red-500" />
                      </div>
                    )}
                    {user.deafened && (
                      <div className="bg-red-600/30 p-1 rounded">
                        <Headphones size={14} className="text-red-500" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Current User Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-600/30 rounded-lg p-4 flex flex-col items-center border-2 border-red-600"
            >
              <div
                className={`w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-2xl font-bold text-white mb-3 ring-2 ${!isMuted ? "ring-green-500 animate-pulse" : "ring-gray-600"
                  }`}
              >
                {userProfile?.username?.[0] || "?"}
              </div>

              <h3 className="text-white font-semibold text-center">
                {userProfile?.username} (You)
              </h3>

              <p className="text-xs text-gray-300 mt-1">
                {!isMuted ? "🎤 Speaking" : "🔇 Muted"}
              </p>

              <div className="flex gap-2 mt-3">
                {isMuted && (
                  <div className="bg-red-600 p-1 rounded">
                    <MicOff size={14} className="text-white" />
                  </div>
                )}
                {isDeafened && (
                  <div className="bg-red-600 p-1 rounded">
                    <Headphones size={14} className="text-white" />
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* VOICE CONTROLS */}
        <div className="px-6 py-4 bg-[#2a2a2a] border-t border-red-600/20">
          {/* Volume Control */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Volume2 size={16} className="text-gray-400" />
              <span className="text-xs text-gray-400">Volume</span>
              <span className="ml-auto text-xs text-gray-400">{volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-600"
            />
          </div>

          {/* Control Buttons */}
          <div className="flex gap-3 justify-center items-center flex-wrap">
            {/* Mute Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleToggleMute}
              className={`p-3 rounded-full transition ${isMuted
                ? "bg-red-600 text-white"
                : "bg-red-600/20 text-red-500 hover:bg-red-600/30"
                }`}
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
            </motion.button>

            {/* Deafen Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleToggleDeafen}
              className={`p-3 rounded-full transition ${isDeafened
                ? "bg-red-600 text-white"
                : "bg-red-600/20 text-red-500 hover:bg-red-600/30"
                }`}
              title={isDeafened ? "Undeafen" : "Deafen"}
            >
              <Headphones size={20} />
            </motion.button>

            {/* Settings Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/profile")}
              className="p-3 rounded-full bg-red-600/20 text-red-500 hover:bg-red-600/30 transition"
              title="Settings"
            >
              <Settings size={20} />
            </motion.button>

            {/* Disconnect Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLeave}
              className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700 transition ml-auto"
              title="Leave Channel"
            >
              <Phone size={20} />
            </motion.button>
          </div>

          {/* Info Text */}
          <p className="text-xs text-gray-500 text-center mt-3">
            {isMuted ? "🔴 Muted" : "🟢 Microphone On"} •{" "}
            {isDeafened ? "🔴 Deafened" : "🟢 Hearing"}
          </p>
        </div>
      </div>
    </div>
  );
}
