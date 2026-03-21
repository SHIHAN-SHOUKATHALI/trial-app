import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  ChevronDown,
  Hash,
  Volume2,
  Settings,
  Lock,
} from "lucide-react";
import ServerSettingsModal from "./ServerSettingsModal";
import ChannelSettingsModal from "./ChannelSettingsModal";

/* ========================= */
/* CHANNEL ROW — defined outside to keep a stable component identity across renders */
/* ========================= */
function ChannelRow({ channel, icon: Icon, activeChannel, setActiveChannel, joinVoiceChannel, unreadChannels, onSettingsClick }) {
  return (
    <div
      onClick={() => {
        setActiveChannel(channel);
        // Reset voice channel when selecting text channel
        if (channel.type === "text") {
          joinVoiceChannel?.(null);
        }
      }}
      className={`group flex items-center justify-between px-2 py-1.5 mx-1 rounded cursor-pointer
      ${String(activeChannel?._id || activeChannel?.id) === String(channel._id || channel.id)
          ? "bg-red-600/30 text-white"
          : "text-gray-400 hover:bg-red-900/20 hover:text-gray-200"
        }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {/* UNREAD DOT */}
        {unreadChannels.includes(channel._id || channel.id) && (
          <span className="w-1.5 h-1.5 bg-white rounded-full shrink-0" />
        )}

        <Icon size={18} className="shrink-0 opacity-80" />

        <span className="truncate">{channel.name}</span>

        {channel.locked && (
          <Lock size={14} className="text-gray-400 shrink-0" />
        )}
      </div>

      <Settings
        size={15}
        onClick={(e) => {
          e.stopPropagation();
          onSettingsClick?.(channel);
        }}
        className="opacity-0 group-hover:opacity-100 hover:text-white"
      />
    </div>
  );
}

/* ========================= */
/* ADD INPUT — defined outside to keep a stable component identity and preserve autoFocus */
/* ========================= */
function AddInput({ creatingType, newChannelName, setNewChannelName, handleAddChannel, setCreatingType }) {
  return (
    <div className="px-3 pb-2">
      <input
        autoFocus
        placeholder={
          creatingType === "voice"
            ? "new-voice-channel"
            : "new-text-channel"
        }
        value={newChannelName}
        onChange={(e) => setNewChannelName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleAddChannel();
          if (e.key === "Escape") setCreatingType(null);
        }}
        className="w-full px-2 py-1 rounded bg-[#2a2a2a] text-white outline-none text-xs placeholder-gray-500 border border-red-600/20 focus:border-red-600"
      />
    </div>
  );
}

export default function ChannelList({
  textChannels = [],
  voiceChannels = [],
  activeChannel,
  setActiveChannel,
  activeVoiceChannel,
  joinVoiceChannel,
  leaveVoiceChannel,
  unreadChannels = [],
  addChannel,
  activeServer,
  updateServer,
  updateChannel,
  deleteChannel,
  deleteServer,
  leaveServer,
  userProfile,
  generateInvite,
}) {
  const [collapsedText, setCollapsedText] = useState(false);
  const [collapsedVoice, setCollapsedVoice] = useState(false);
  const [showServerSettings, setShowServerSettings] = useState(false);
  const [editingChannel, setEditingChannel] = useState(null);

  const [creatingType, setCreatingType] = useState(null); // "text" | "voice"
  const [newChannelName, setNewChannelName] = useState("");

  /* ========================= */
  /* ADD CHANNEL */
  /* ========================= */
  const handleAddChannel = () => {
    if (!newChannelName.trim() || !creatingType) return;

    addChannel({
      _id: Date.now(),
      name: newChannelName
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-"),
      type: creatingType,
      locked: false,
    });

    setNewChannelName("");
    setCreatingType(null);
  };

  return (
    <div className="w-60 bg-[#1a1a1a] h-full flex flex-col text-sm select-none overflow-hidden">
      {/* ========================= */}
      {/* SERVER HEADER */}
      {/* ========================= */}
      <div
        onClick={() => setShowServerSettings(true)}
        className="h-12 px-4 flex items-center justify-between hover:bg-gray-800/50 cursor-pointer border-b border-black shadow-sm group"
      >
        <h1 className="font-bold text-white truncate max-w-[140px]">
          {activeServer?.name || "Server"}
        </h1>
        <ChevronDown size={18} className="text-gray-400 group-hover:text-white transition" />
      </div>

      <div className="flex-1 overflow-y-auto">

        {/* ========================= */}
        {/* TEXT CHANNELS */}
        {/* ========================= */}
        <Header
          title="Text Channels"
          collapsed={collapsedText}
          setCollapsed={setCollapsedText}
          onAdd={() => setCreatingType("text")}
        />

        {creatingType === "text" && (
          <AddInput
            creatingType={creatingType}
            newChannelName={newChannelName}
            setNewChannelName={setNewChannelName}
            handleAddChannel={handleAddChannel}
            setCreatingType={setCreatingType}
          />
        )}

        {!collapsedText &&
          textChannels.map((channel) => (
            <ChannelRow
              key={channel._id || channel.id}
              channel={channel}
              icon={Hash}
              activeChannel={activeChannel}
              setActiveChannel={setActiveChannel}
              joinVoiceChannel={joinVoiceChannel}
              unreadChannels={unreadChannels}
              onSettingsClick={(c) => setEditingChannel(c)}
            />
          ))}

        {/* ========================= */}
        {/* VOICE CHANNELS */}
        {/* ========================= */}
        <Header
          title="Voice Channels"
          collapsed={collapsedVoice}
          setCollapsed={setCollapsedVoice}
          onAdd={() => setCreatingType("voice")}
        />

        {creatingType === "voice" && (
          <AddInput
            creatingType={creatingType}
            newChannelName={newChannelName}
            setNewChannelName={setNewChannelName}
            handleAddChannel={handleAddChannel}
            setCreatingType={setCreatingType}
          />
        )}

        {!collapsedVoice &&
          voiceChannels.map((channel) => (
            <div key={channel._id || channel.id}>
              <div className="group flex items-center justify-between px-2 py-1.5 mx-1 rounded cursor-pointer hover:bg-red-900/20">
                <div
                  onClick={() => setActiveChannel(channel)}
                  className={`flex items-center gap-2 flex-1 ${String(activeVoiceChannel?._id || activeVoiceChannel?.id) === String(channel._id || channel.id)
                    ? "text-white"
                    : "text-gray-400"
                    }`}
                >
                  <Volume2 size={18} className="shrink-0 opacity-80" />
                  <p className="truncate mr-auto">{channel.name}</p>
                  <Settings
                    size={15}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingChannel(channel);
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-white transition-opacity ml-2 shrink-0"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (String(activeVoiceChannel?._id || activeVoiceChannel?.id) === String(channel._id || channel.id)) {
                      leaveVoiceChannel();
                    } else {
                      joinVoiceChannel(channel);
                    }
                  }}
                  className={`text-xs px-2 py-0.5 rounded transition ${String(activeVoiceChannel?._id || activeVoiceChannel?.id) === String(channel._id || channel.id)
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-red-600/30 text-red-500 hover:bg-red-600"
                    }`}
                >
                  {String(activeVoiceChannel?._id || activeVoiceChannel?.id) === String(channel._id || channel.id) ? "Leave" : "Join"}
                </motion.button>
              </div>
            </div>
          ))}
      </div>

      {showServerSettings && activeServer && (
        <ServerSettingsModal
          server={activeServer}
          userProfile={userProfile}
          onClose={() => setShowServerSettings(false)}
          onSave={updateServer}
          onDelete={deleteServer}
          onLeave={leaveServer}
          generateInvite={generateInvite}
        />
      )}

      {editingChannel && (
        <ChannelSettingsModal
          channel={editingChannel}
          onClose={() => setEditingChannel(null)}
          onSave={updateChannel}
          onDelete={deleteChannel}
        />
      )}
    </div>
  );
}

/* ========================= */
/* HEADER COMPONENT */
/* ========================= */
function Header({ title, collapsed, setCollapsed, onAdd }) {
  return (
    <div
      onClick={() => setCollapsed(!collapsed)}
      className="group flex items-center justify-between px-3 py-2 cursor-pointer"
    >
      <div className="flex items-center gap-1 text-xs font-semibold text-gray-400 uppercase group-hover:text-gray-300">
        <ChevronDown
          size={12}
          className={`transition-transform ${collapsed ? "-rotate-90" : ""
            }`}
        />
        {title}
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
