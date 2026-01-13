import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./Pages/Login";
import Registration from "./Pages/Registration";
import Sidebar from "./Pages/Sidebar";
import ChannelList from "./Pages/Channellist";
import ChatWindow from "./Pages/Chatwindow";
import MemberList from "./Pages/Memberlist";
import Profile from "./Pages/Profile";
import InviteModal from "./Pages/InviteModal";
import ChatBot from "./Pages/ChatBot";
import BotBuilder from "./Pages/BotBuilder";

/* ========================= */
/* PROTECTED ROUTE */
/* ========================= */
function ProtectedRoute({ isLoggedIn, children }) {
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  /* ========================= */
  /* THEME */
  const theme = {
    background: "bg-[#36393f]",
    sidebar: "bg-[#202225]",
    channelList: "bg-[#2f3136]",
    chatBg: "bg-[#36393f]",
    inputBg: "bg-[#40444b]",
    textPrimary: "text-white",
    textSecondary: "text-gray-400",
  };

  /* ========================= */
  /* USER PROFILE */
  const [userProfile, setUserProfile] = useState({
    username: "Shiahn",
    avatar: "",
    bio: "Hey! I am using Discord Clone 🚀",
    status: "online",
    customStatus: "",
  });

  /* ========================= */
  /* FRIENDS */
  const [friends] = useState([
    { id: 1, name: "Admin", status: "online" },
    { id: 2, name: "DJ", status: "idle" },
    { id: 3, name: "Alice", status: "offline" },
    { id: 4, name: "Bob", status: "invisible" },
  ]);

  /* ========================= */
  /* DIRECT MESSAGES */
  const [activeDM, setActiveDM] = useState(null);
  const [dmMessages, setDmMessages] = useState({});

  const sendDMMessage = (message) => {
    if (!activeDM) return;

    const msgObj =
      typeof message === "string"
        ? {
            id: Date.now(),
            user: userProfile.username,
            text: message.trim(),
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            reactions: {},
          }
        : message;

    setDmMessages((prev) => ({
      ...prev,
      [activeDM.id]: [...(prev[activeDM.id] || []), msgObj],
    }));
  };

  /* ========================= */
  /* SERVERS & CHANNELS */
  const [servers, setServers] = useState([
    {
      id: 1,
      name: "My Server",
      channels: [
        { id: 1, name: "general", type: "text" },
        { id: 2, name: "random", type: "text" },
        { id: 3, name: "music", type: "voice" },
      ],
      invites: [],
    },
  ]);

  const [activeServerId, setActiveServerId] = useState(1);
  const [activeChannel, setActiveChannel] = useState(
    servers[0]?.channels[0] || null
  );

  const activeServer =
    activeServerId !== null
      ? servers.find((s) => s.id === activeServerId)
      : null;

  const textChannels =
    activeServer?.channels.filter((c) => c.type === "text") || [];
  const voiceChannels =
    activeServer?.channels.filter((c) => c.type === "voice") || [];

  /* ========================= */
  /* SERVER ACTIONS */
  const addServer = (newServer) => {
    setServers((prev) => [...prev, newServer]);
    setActiveServerId(newServer.id);
    setActiveChannel(newServer.channels[0] || null);
    setActiveDM(null);
  };

  const updateServer = (updatedServer) => {
    setServers((prev) =>
      prev.map((s) => (s.id === updatedServer.id ? updatedServer : s))
    );
  };

  const deleteServer = (serverId) => {
    setServers((prev) => prev.filter((s) => s.id !== serverId));
    setActiveServerId(null);
    setActiveChannel(null);
    setActiveDM(null);
  };

  const addChannel = (channel) => {
    if (!activeServerId) return;

    setServers((prev) =>
      prev.map((server) =>
        server.id === activeServerId
          ? { ...server, channels: [...server.channels, channel] }
          : server
      )
    );
    setActiveChannel(channel);
    setActiveDM(null);
  };

  /* ========================= */
  /* INVITES */
  const generateInvite = (serverId, expiresInHours = 24) => {
    const link = `https://discord-clone.com/invite/${Date.now()}`;
    const expiration = new Date(Date.now() + expiresInHours * 3600 * 1000);

    setServers((prev) =>
      prev.map((s) =>
        s.id === serverId
          ? { ...s, invites: [...s.invites, { link, expiration }] }
          : s
      )
    );

    return link;
  };

  const [showInviteModal, setShowInviteModal] = useState(false);

  /* ========================= */
  /* CHANNEL MESSAGES */
  const [messagesByChannel, setMessagesByChannel] = useState({});

  const sendMessage = (message) => {
    if (!activeChannel) return;

    const msgObj =
      typeof message === "string"
        ? {
            id: Date.now(),
            user: userProfile.username,
            text: message.trim(),
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            reactions: {},
          }
        : message;

    setMessagesByChannel((prev) => ({
      ...prev,
      [activeChannel.id]: [...(prev[activeChannel.id] || []), msgObj],
    }));
  };

  const editMessage = (messageId, newText) => {
    if (!activeChannel) return;

    setMessagesByChannel((prev) => ({
      ...prev,
      [activeChannel.id]: (prev[activeChannel.id] || []).map((msg) =>
        msg.id === messageId
          ? { ...msg, text: newText?.trim() || msg.text, edited: true }
          : msg
      ),
    }));
  };

  const deleteMessage = (messageId) => {
    if (!activeChannel) return;

    setMessagesByChannel((prev) => ({
      ...prev,
      [activeChannel.id]: (prev[activeChannel.id] || []).filter(
        (msg) => msg.id !== messageId
      ),
    }));
  };

  /* ========================= */
  /* CLEAR ALL USER DATA */
  const clearAllUserData = () => {
    localStorage.clear();
    setMessagesByChannel({});
    setDmMessages({});
    setServers([]);
    setActiveServerId(null);
    setActiveChannel(null);
    setActiveDM(null);
    setUserProfile({
      username: "",
      avatar: "",
      bio: "",
      status: "offline",
      customStatus: "",
    });
    setIsLoggedIn(false);
  };

  /* ========================= */
  /* LOGIN PERSISTENCE */
  useEffect(() => {
    if (localStorage.getItem("isLoggedIn") === "true") {
      setIsLoggedIn(true);
    }
  }, []);

  const allMessages = [
    ...Object.values(messagesByChannel).flat(),
    ...Object.values(dmMessages).flat(),
  ];

  /* ========================= */
  /* ROUTES */
  return (
    <>
      <Routes>
        {/* DISCORD */}
        <Route
          path="/discord"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <div className={`flex h-screen ${theme.background}`}>
                <Sidebar
                  servers={servers}
                  activeServer={activeServer}
                  setActiveServer={(server) => {
                    setActiveServerId(server?.id ?? null);
                    setActiveChannel(null);
                    setActiveDM(null);
                  }}
                  addServer={addServer}
                  updateServer={updateServer}
                  deleteServer={deleteServer}
                  theme={theme}
                  userProfile={userProfile}
                  generateInvite={generateInvite}
                />

                {activeServer && !activeDM && (
                  <ChannelList
                    textChannels={textChannels}
                    voiceChannels={voiceChannels}
                    activeChannel={activeChannel}
                    setActiveChannel={setActiveChannel}
                    addChannel={addChannel}
                    theme={theme}
                  />
                )}

                {activeServer && (
                  <ChatWindow
                    activeChannel={activeChannel}
                    activeDM={activeDM}
                    messages={
                      activeDM
                        ? dmMessages[activeDM.id] || []
                        : messagesByChannel[activeChannel?.id] || []
                    }
                    sendMessage={activeDM ? sendDMMessage : sendMessage}
                    editMessage={editMessage}
                    deleteMessage={deleteMessage}
                    userProfile={userProfile}
                    friends={friends}
                    allMessages={allMessages}
                    channels={textChannels}
                  />
                )}

                {activeServer && (
                  <MemberList
                    theme={theme}
                    friends={friends}
                    userProfile={userProfile}
                    setActiveDM={setActiveDM}
                    setActiveChannel={setActiveChannel}
                  />
                )}
              </div>
            </ProtectedRoute>
          }
        />

        

        {/* BOT BUILDER */}
        <Route
          path="/bots"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <BotBuilder channels={textChannels} />
            </ProtectedRoute>
          }
        />

        {/* PROFILE */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Profile
                theme={theme}
                userProfile={userProfile}
                setUserProfile={setUserProfile}
                friends={friends}
                clearAllUserData={clearAllUserData}
              />
            </ProtectedRoute>
          }
        />

        {/* AUTH */}
        <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
        <Route path="/registration" element={<Registration />} />

        {/* FALLBACK */}
        <Route
          path="*"
          element={
            isLoggedIn ? <Navigate to="/discord" /> : <Navigate to="/login" />
          }
        />
      </Routes>

      {isLoggedIn && <ChatBot />}
    </>
  );
}
