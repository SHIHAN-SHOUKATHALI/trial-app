import React, { useState } from "react";
import {
  Plus,
  ChevronDown,
  Hash,
  Volume2,
  Settings,
  Lock,
  User,
} from "lucide-react";

export default function ChannelList({
  textChannels = [],
  voiceChannels = [],
  activeChannel,
  setActiveChannel,
  unreadChannels = [],
  addChannel,
}) {
  const [collapsedText, setCollapsedText] = useState(false);
  const [collapsedVoice, setCollapsedVoice] = useState(false);

  const [creatingType, setCreatingType] = useState(null); // "text" | "voice"
  const [newChannelName, setNewChannelName] = useState("");

  /* ========================= */
  /* ADD CHANNEL */
  /* ========================= */
  const handleAddChannel = () => {
    if (!newChannelName.trim() || !creatingType) return;

    addChannel({
      id: Date.now(),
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

  /* ========================= */
  /* CHANNEL ROW */
  /* ========================= */
  const ChannelRow = ({ channel, icon: Icon }) => {
    const isActive = activeChannel?.id === channel.id;
    const isUnread = unreadChannels.includes(channel.id);

    return (
      <div
        onClick={() => setActiveChannel(channel)}
        className={`group flex items-center justify-between px-2 py-1.5 mx-1 rounded cursor-pointer
        ${
          isActive
            ? "bg-[#40444b] text-white"
            : "text-gray-400 hover:bg-[#3a3c43] hover:text-gray-200"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {/* UNREAD DOT */}
          {isUnread && (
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
          className="opacity-0 group-hover:opacity-100 hover:text-white"
        />
      </div>
    );
  };

  /* ========================= */
  /* ADD INPUT */
  /* ========================= */
  const AddInput = () => (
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
        className="w-full px-2 py-1 rounded bg-[#40444b] text-white outline-none text-xs"
      />
    </div>
  );

  return (
    <div className="w-60 bg-[#2f3136] h-full flex flex-col text-sm select-none overflow-y-auto">

      {/* ========================= */}
      {/* TEXT CHANNELS */}
      {/* ========================= */}
      <Header
        title="Text Channels"
        collapsed={collapsedText}
        setCollapsed={setCollapsedText}
        onAdd={() => setCreatingType("text")}
      />

      {creatingType === "text" && <AddInput />}

      {!collapsedText &&
        textChannels.map((channel) => (
          <ChannelRow key={channel.id} channel={channel} icon={Hash} />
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

      {creatingType === "voice" && <AddInput />}

      {!collapsedVoice &&
        voiceChannels.map((channel) => (
          <div key={channel.id}>
            <ChannelRow channel={channel} icon={Volume2} />

            {/* CONNECTED USERS (PLACEHOLDER) */}
            {activeChannel?.id === channel.id && (
              <div className="ml-8 mt-1 space-y-1 text-gray-300 text-xs">
                <div className="flex items-center gap-2">
                  <User size={14} /> You
                </div>
              </div>
            )}
          </div>
        ))}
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
          className={`transition-transform ${
            collapsed ? "-rotate-90" : ""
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
