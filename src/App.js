import { useState, useEffect, useCallback, useRef } from "react";
import { Routes, Route, Navigate, useParams, useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import api from "./utils/api";
import io from "socket.io-client";
import Login from "./Pages/Login";
import Registration from "./Pages/Registration";
import Sidebar from "./Pages/Sidebar";
import ChannelList from "./Pages/Channellist";
import ChatWindow from "./Pages/Chatwindow";
import MemberList from "./Pages/Memberlist";
import Profile from "./Pages/Profile";
import ChatBot from "./Pages/ChatBot";
import BotBuilder from "./Pages/BotBuilder";
import VoiceChannelRoom from "./Pages/VoiceChannelRoom";
import DMList from "./Pages/DMList";
import FriendsDashboard from "./Pages/FriendsDashboard";
import AdminDashboard from "./Pages/AdminDashboard";
import SplashScreen from "./components/SplashScreen";
import PageTransition from "./components/PageTransition";
import Community from "./Pages/Community";

const socket = io("http://localhost:5000");

/* ========================= */
/* PROTECTED ROUTE */
/* ========================= */
function ProtectedRoute({ isLoggedIn, children }) {
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  return <PageTransition>{children}</PageTransition>;
}

function InviteHandler({ isLoggedIn, joinServer }) {
  const { serverId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn && serverId) {
      joinServer(serverId)
        .then(() => {
          navigate("/discord");
        })
        .catch((err) => {
          console.error("Failed to join server URL:", err);
          navigate("/discord");
        });
    }
  }, [isLoggedIn, serverId, joinServer, navigate]);

  if (!isLoggedIn) return <Navigate to="/login" replace />;
  return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#1a1a1a] text-white">
      <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-lg font-semibold">Joining Server...</p>
    </div>
  );
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();

  /* ========================= */
  /* THEME SYSTEM (Customization) */
  const themes = {
    dark: {
      key: "dark",
      background: "bg-[#1a1a1a]",
      sidebar: "bg-[#0f0f0f]",
      channelList: "bg-[#1a1a1a]",
      chatBg: "bg-[#1a1a1a]",
      inputBg: "bg-[#2a2a2a]",
      textPrimary: "text-white",
      textSecondary: "text-gray-400",
    },
    light: {
      key: "light",
      background: "bg-[#ffffff]",
      sidebar: "bg-[#f2f3f5]",
      channelList: "bg-[#ffffff]",
      chatBg: "bg-[#ffffff]",
      inputBg: "bg-[#ebedef]",
      textPrimary: "text-black",
      textSecondary: "text-gray-600",
    },
    midnight: {
      key: "midnight",
      background: "bg-[#0a0a0c]",
      sidebar: "bg-[#050505]",
      channelList: "bg-[#0a0a0c]",
      chatBg: "bg-[#0a0a0c]",
      inputBg: "bg-[#1a1a1d]",
      textPrimary: "text-blue-100",
      textSecondary: "text-blue-300",
    },
    rose: {
      key: "rose",
      background: "bg-[#1a0f12]",
      sidebar: "bg-[#0f080a]",
      channelList: "bg-[#1a0f12]",
      chatBg: "bg-[#1a0f12]",
      inputBg: "bg-[#2a1a1d]",
      textPrimary: "text-rose-100",
      textSecondary: "text-rose-400",
    }
  };

  const [activeThemeName, setActiveThemeName] = useState("dark");
  const theme = themes[activeThemeName] || themes.dark;

  const changeTheme = async (themeName) => {
    setActiveThemeName(themeName);
    try {
      await api.put("/profile", { theme: themeName });
    } catch (e) { console.error("Failed to save theme:", e); }
  };

  /* ========================= */
  /* USER PROFILE */
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : {
      username: "Guest",
      uniqueId: "Z-000000",
      avatar: "",
      bio: "Hey! 🚀",
      status: "online",
      customStatus: "",
      role: "user",
    };
  });
  const userId = userProfile?.id || userProfile?._id;

  /* ========================= */
  /* FRIENDS */
  const [friends, setFriends] = useState([]);

  const sendFriendRequest = async (uniqueId) => {
    try {
      const res = await api.post("/friend-requests/send", { uniqueId });
      return res.data;
    } catch (err) {
      console.error("Failed to send friend request:", err.response?.data?.error || err.message);
      throw err;
    }
  };

  const acceptFriendRequest = async (notifId) => {
    try {
      const res = await api.post(`/friend-requests/accept/${notifId}`);
      setFriends((prev) => [...prev, res.data.friend]);
      setNotifications((prev) => prev.map(n => n._id === notifId ? { ...n, read: true } : n));
      return res.data;
    } catch (err) {
      console.error("Failed to accept friend request:", err);
      throw err;
    }
  };

  const declineFriendRequest = async (notifId) => {
    try {
      await api.post(`/friend-requests/decline/${notifId}`);
      setNotifications((prev) => prev.map(n => n._id === notifId ? { ...n, read: true } : n));
    } catch (err) {
      console.error("Failed to decline friend request:", err);
      throw err;
    }
  };

  /* ========================= */
  /* DIRECT MESSAGES */
  const [activeDM, setActiveDM] = useState(null);
  const [dmMessages, setDmMessages] = useState({});
  const [replyTarget, setReplyTarget] = useState(null);

  const sendDMMessage = (messageData) => {
    if (!activeDM || !userId) return;

    // Handle both string content and object with file data
    const isFile = typeof messageData === "object" && messageData.type === "file";

    socket.emit("send-direct-message", {
      recipientId: activeDM._id || activeDM.id,
      content: isFile ? messageData.text : messageData,
      senderId: userId,
      ...(isFile && {
        type: "file",
        fileData: messageData.fileData,
        fileType: messageData.fileType,
        fileName: messageData.name,
        fileSize: messageData.size,
      }),
    });
    setReplyTarget(null);
  };

  /* ========================= */
  /* SERVERS & CHANNELS */
  const [servers, setServers] = useState([]);
  const hasInitializedServer = useRef(false);

  const [activeServerId, setActiveServerId] = useState(null);
  const [activeChannel, setActiveChannel] = useState(null);
  const [channels, setChannels] = useState([]);
  const [activeVoiceChannel, setActiveVoiceChannel] = useState(null);
  const [connectedVoiceUsers, setConnectedVoiceUsers] = useState([]);

  const activeServer =
    activeServerId !== null
      ? servers.find((s) => String(s._id || s.id) === String(activeServerId))
      : null;

  const textChannels =
    channels.filter((c) => c.type === "text") || [];
  const voiceChannels =
    channels.filter((c) => c.type === "voice") || [];

  useEffect(() => {
    if (isLoggedIn && userId) {
      // Identify immediately if already connected
      if (socket.connected) {
        socket.emit("user-identify", userId);
      }

      // Re-identify if the socket reconnects (e.g. server restart)
      const onConnect = () => socket.emit("user-identify", userId);
      socket.on("connect", onConnect);
      const handleStatusChange = ({ userId: changedUserId, status, customStatus }) => {
        if (String(changedUserId) === String(userId)) {
          setUserProfile((prev) => ({ ...prev, status, customStatus }));
        }

        setServers((prev) =>
          prev.map((s) => ({
            ...s,
            members: s.members.map((m) =>
              String(m._id || m.id) === String(changedUserId)
                ? { ...m, status, customStatus }
                : m
            )
          }))
        );

        setFriends((prev) =>
          prev.map((f) =>
            String(f._id || f.id) === String(changedUserId)
              ? { ...f, status, customStatus }
              : f
          )
        );
      };

      socket.on("user-status-changed", handleStatusChange);
      return () => {
        socket.off("user-status-changed", handleStatusChange);
        socket.off("connect", onConnect);
      };
    }
  }, [isLoggedIn, userId]);

  const updateStatus = (status) => {
    if (userId) {
      socket.emit("user-set-status", { userId, status });
    }
  };

  const updateCustomStatus = (customStatus) => {
    if (userId) {
      socket.emit("user-update-custom-status", { userId, customStatus });
    }
  };

  useEffect(() => {
    if (activeServerId) {
      api.get(`/servers/${activeServerId}/channels`).then((res) => {
        setChannels(res.data);
        if (res.data.length > 0) setActiveChannel(res.data[0]);
      });
    }
  }, [activeServerId]);

  useEffect(() => {
    if (activeChannel) {
      socket.emit("join-channel", activeChannel._id || activeChannel.id);

      if (activeChannel.type === "text") {
        api.get(`/channels/${activeChannel._id || activeChannel.id}/messages`).then((res) => {
          setMessagesByChannel((prev) => ({
            ...prev,
            [activeChannel._id || activeChannel.id]: res.data,
          }));
        });
      }
    }
  }, [activeChannel]);

  useEffect(() => {
    if (activeDM) {
      const dmId = activeDM._id || activeDM.id;
      api.get(`/dm/${dmId}`).then((res) => {
        setDmMessages((prev) => ({
          ...prev,
          [dmId]: res.data,
        }));
      }).catch((err) => {
        console.error("Failed to fetch DM messages:", err);
      });
    }
  }, [activeDM]);

  useEffect(() => {
    const handleNewMessage = (message) => {
      const channelId = message.channel;
      setMessagesByChannel((prev) => ({
        ...prev,
        [channelId]: [...(prev[channelId] || []), message],
      }));
    };

    const handleMessageUpdated = (updatedMsg) => {
      const channelId = updatedMsg.channel;
      setMessagesByChannel((prev) => ({
        ...prev,
        [channelId]: (prev[channelId] || []).map((msg) =>
          (msg._id || msg.id) === (updatedMsg._id || updatedMsg.id) ? updatedMsg : msg
        ),
      }));
    };

    const handleMessageDeleted = (messageId) => {
      setMessagesByChannel((prev) => {
        const newState = { ...prev };
        Object.keys(newState).forEach((chId) => {
          newState[chId] = newState[chId].filter(
            (msg) => (msg._id || msg.id) !== messageId
          );
        });
        return newState;
      });
    };

    const handleMessageReacted = ({ messageId, reactions }) => {
      setMessagesByChannel((prev) => {
        const newState = { ...prev };
        Object.keys(newState).forEach((chId) => {
          newState[chId] = newState[chId].map((msg) =>
            (msg._id || msg.id) === messageId ? { ...msg, reactions } : msg
          );
        });
        return newState;
      });
    };

    socket.on("new-message", handleNewMessage);
    socket.on("message-updated", handleMessageUpdated);
    socket.on("message-deleted", handleMessageDeleted);
    socket.on("message-reacted", handleMessageReacted);

    socket.on("new-direct-message", (message) => {
      const otherId = message.author._id === userId ? message.recipient : message.author._id;
      setDmMessages((prev) => ({
        ...prev,
        [otherId]: [...(prev[otherId] || []), message],
      }));
    });

    socket.on("new-notification", (notif) => {
      setNotifications((prev) => [notif, ...prev]);
    });

    // Admin: real-time new report ping → bump notifications so admin sees it
    socket.on("new-report", () => {
      setNotifications((prev) => [{
        _id: Date.now().toString(),
        type: "generic",
        message: "⚠️ A new user report was submitted.",
        read: false,
        createdAt: new Date().toISOString(),
      }, ...prev]);
    });

    socket.on("server-updated", (updatedServer) => {
      setServers((prev) =>
        prev.map((s) => (String(s._id || s.id) === String(updatedServer._id || updatedServer.id) ? { ...s, ...updatedServer } : s))
      );
    });

    socket.on("channel-updated", (updatedChannel) => {
      setServers((prev) =>
        prev.map((s) => ({
          ...s,
          channels: s.channels?.map((c) => (String(c._id || c.id) === String(updatedChannel._id || updatedChannel.id) ? { ...c, ...updatedChannel } : c))
        }))
      );
    });

    socket.on("channel-deleted", ({ channelId }) => {
      setServers((prev) =>
        prev.map((s) => ({
          ...s,
          channels: s.channels?.filter((c) => String(c._id || c.id) !== String(channelId))
        }))
      );
    });

    socket.on("user-status-changed", ({ userId: changedId, status, customStatus }) => {
      if (changedId === userId) {
        setUserProfile(prev => ({ ...prev, status, customStatus }));
      }
      setFriends(prev => prev.map(f =>
        String(f._id || f.id) === String(changedId) ? { ...f, status, customStatus } : f
      ));
    });

    return () => {
      socket.off("new-message", handleNewMessage);
      socket.off("message-updated", handleMessageUpdated);
      socket.off("message-deleted", handleMessageDeleted);
      socket.off("message-reacted", handleMessageReacted);
      socket.off("new-direct-message");
      socket.off("new-notification");
    };
  }, [userId]);

  /* ========================= */
  /* VOICE CHANNEL HANDLERS */
  const joinVoiceChannel = (voiceChannel) => {
    setActiveVoiceChannel(voiceChannel);
    setConnectedVoiceUsers([]);
  };

  const leaveVoiceChannel = () => {
    setActiveVoiceChannel(null);
    setConnectedVoiceUsers([]);
  };

  /* ========================= */
  /* SERVER ACTIONS */
  const addServer = async (serverData) => {
    try {
      const res = await api.post("/servers", serverData);
      setServers((prev) => [...prev, res.data.server]);
      setActiveServerId(res.data.server._id);
    } catch (err) {
      console.error("Failed to create server:", err);
    }
  };

  const updateServer = async (updatedServer) => {
    try {
      const res = await api.put(`/servers/${updatedServer._id || updatedServer.id}`, {
        name: updatedServer.name,
        icon: updatedServer.icon
      });
      const serverFromDb = res.data;
      setServers((prev) =>
        prev.map((s) => (String(s._id || s.id) === String(serverFromDb._id || serverFromDb.id) ? serverFromDb : s))
      );
    } catch (err) {
      console.error("Failed to update server:", err);
    }
  };

  const updateChannel = async (channelId, updates) => {
    try {
      const res = await api.put(`/channels/${channelId}`, updates);
      setServers((prev) =>
        prev.map((s) => ({
          ...s,
          channels: s.channels?.map((c) => (String(c._id || c.id) === String(channelId) ? { ...c, ...res.data } : c))
        }))
      );
    } catch (err) {
      console.error("Failed to update channel:", err);
    }
  };

  const deleteChannel = async (channelId) => {
    try {
      await api.delete(`/channels/${channelId}`);
      setServers((prev) =>
        prev.map((s) => ({
          ...s,
          channels: s.channels?.filter((c) => String(c._id || c.id) !== String(channelId))
        }))
      );
      if (String(activeChannel?._id || activeChannel?.id) === String(channelId)) {
        setActiveChannel(null);
      }
    } catch (err) {
      console.error("Failed to delete channel:", err);
    }
  };

  const joinServer = async (serverId) => {
    try {
      const res = await api.post(`/servers/join/${serverId}`);
      const joinedServer = res.data;

      setServers((prev) => {
        const exists = prev.find(s => String(s._id || s.id) === String(joinedServer._id));
        if (exists) return prev;
        return [...prev, joinedServer];
      });

      setActiveServerId(joinedServer._id);
      return joinedServer;
    } catch (err) {
      console.error("Failed to join server logic:", err);
      throw err;
    }
  };

  const deleteServer = async (serverId) => {
    try {
      await api.post(`/servers/leave/${serverId}`);
      setServers((prev) => prev.filter((s) => String(s._id || s.id) !== String(serverId)));
      setActiveServerId(null);
      setActiveChannel(null);
      setActiveDM(null);
    } catch (err) {
      console.error("Failed to delete server:", err);
      alert(err.response?.data?.error || "Failed to delete server");
    }
  };

  const leaveServer = async (serverId) => {
    try {
      await api.post(`/servers/leave/${serverId}`);
      setServers((prev) => prev.filter((s) => String(s._id || s.id) !== String(serverId)));
      setActiveServerId(null);
      setActiveChannel(null);
      setActiveDM(null);
    } catch (err) {
      console.error("Failed to leave server:", err);
      alert(err.response?.data?.error || "Failed to leave server");
    }
  };

  const addChannel = async (channelData) => {
    if (!activeServerId) return;
    try {
      const res = await api.post(`/servers/${activeServerId}/channels`, channelData);
      setChannels((prev) => [...prev, res.data]);
      setActiveChannel(res.data);
    } catch (err) {
      console.error("Failed to create channel:", err);
    }
  };

  /* ========================= */
  /* INVITES */
  const generateInvite = (serverId, expiresInHours = 24) => {
    const link = `${window.location.origin}/invite/${serverId}`;
    const expiration = new Date(Date.now() + expiresInHours * 3600 * 1000);

    setServers((prev) =>
      prev.map((s) =>
        (s._id || s.id) === serverId
          ? { ...s, invites: [...(s.invites || []), { link, expiration }] }
          : s
      )
    );

    return link;
  };

  /* ========================= */
  /* NOTIFICATIONS */
  const [notifications, setNotifications] = useState([]);

  const markNotificationAsRead = async (notificationId) => {
    // Optimistic UI update
    setNotifications((prev) =>
      prev.map((notif) =>
        (notif._id || notif.id) === notificationId ? { ...notif, read: true } : notif
      )
    );
    try {
      await api.put(`/notifications/${notificationId}/read`);
    } catch (e) {
      console.error("Failed to mark notification read", e);
    }
  };

  const deleteNotification = async (notificationId) => {
    setNotifications((prev) => prev.filter((notif) => (notif._id || notif.id) !== notificationId));
    try {
      await api.delete(`/notifications/${notificationId}`);
    } catch (e) {
      console.error("Failed to delete notification", e);
    }
  };

  const clearAllNotifications = async () => {
    setNotifications([]);
    try {
      await api.delete(`/notifications`);
    } catch (e) {
      console.error("Failed to clear notifications", e);
    }
  };


  /* ========================= */
  /* CHANNEL MESSAGES */
  const [messagesByChannel, setMessagesByChannel] = useState({});

  const sendMessage = (messageData) => {
    if (!activeChannel || !userId) return;

    // Handle both string content and object with file data
    const isFile = typeof messageData === "object" && messageData.type === "file";

    socket.emit("send-message", {
      channelId: activeChannel._id || activeChannel.id,
      content: isFile ? messageData.text : messageData,
      userId,
      replyTo: replyTarget?._id || replyTarget?.id || null,
      ...(isFile && {
        type: "file",
        fileData: messageData.fileData,
        fileType: messageData.fileType,
        fileName: messageData.name,
        fileSize: messageData.size,
      }),
    });
    setReplyTarget(null);
  };

  const editMessage = (messageId, newContent) => {
    if (!activeChannel) return;
    socket.emit("edit-message", {
      messageId,
      content: newContent,
      channelId: activeChannel._id || activeChannel.id,
    });
  };

  const deleteMessage = (messageId) => {
    if (activeChannel) {
      // Channel message delete via socket
      socket.emit("delete-message", {
        messageId,
        channelId: activeChannel._id || activeChannel.id,
      });
    } else if (activeDM) {
      // DM delete — emit to server and remove from local state
      socket.emit("delete-dm-message", { messageId });
      const dmId = activeDM._id || activeDM.id;
      setDmMessages(prev => ({
        ...prev,
        [dmId]: (prev[dmId] || []).filter(m => (m._id || m.id) !== messageId),
      }));
    }
  };

  const reactToMessage = (messageId, emoji) => {
    if (!activeChannel) return;
    socket.emit("react-message", {
      messageId,
      emoji,
      channelId: activeChannel._id || activeChannel.id,
    });
  };

  /* ========================= */
  /* CLEAR ALL USER DATA */
  const clearAllUserData = () => {
    const currentUserId = userProfile?._id || userProfile?.id;
    if (currentUserId) {
      // Force status to offline so other clients see immediately
      socket.emit("user-set-status", { userId: currentUserId, status: "offline" });
    }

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
  /* DATA FETCHING */
  const [blockedUsers, setBlockedUsers] = useState([]);

  const blockUser = async (userId) => {
    try {
      const res = await api.post(`/users/block/${userId}`);
      setBlockedUsers(res.data.blocked);
      // Optional: remove from friends locally or rely on a hard refresh
      setFriends(prev => prev.filter(f => (f._id || f.id) !== userId));
      if (activeDM && (activeDM._id || activeDM.id) === userId) setActiveDM(null);
    } catch (e) { console.error("Failed to block:", e); }
  };

  const unblockUser = async (userId) => {
    try {
      const res = await api.post(`/users/unblock/${userId}`);
      setBlockedUsers(res.data.blocked);
    } catch (e) { console.error("Failed to unblock:", e); }
  };

  const fetchData = useCallback(async () => {
    try {
      const [serversRes, friendsRes, notificationsRes, blockedRes] = await Promise.all([
        api.get("/servers"),
        api.get("/friends"),
        api.get("/notifications"),
        api.get("/users/blocked")
      ]);
      setServers(serversRes.data);
      setFriends(friendsRes.data);
      setNotifications(notificationsRes.data);
      setBlockedUsers(blockedRes.data || []);
      return serversRes.data;
    } catch (error) {
      console.error("Failed to fetch data:", error);
      return [];
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchData();
    }
  }, [isLoggedIn, fetchData]);

  // Auto-select first server only on initial load (when servers first arrive)
  useEffect(() => {
    if (servers.length > 0 && !hasInitializedServer.current) {
      hasInitializedServer.current = true;
      setActiveServerId(servers[0]._id || servers[0].id);
    }
  }, [servers]);

  /* ========================= */
  /* LOGIN PERSISTENCE */
  useEffect(() => {
    const checkAuth = async () => {
      // Premium Feel: show the splash screen for at least 1.2s
      const startTime = Date.now();

      if (localStorage.getItem("isLoggedIn") === "true") {
        try {
          const res = await api.get("/profile");
          if (res.data.role !== "guest") {
            setIsLoggedIn(true);
            setUserProfile(res.data);
            if (res.data.theme) setActiveThemeName(res.data.theme);
            localStorage.setItem("user", JSON.stringify(res.data));
          } else {
            clearAllUserData();
          }
        } catch (e) {
          console.error("Auth check failed", e);
          clearAllUserData();
        }
      }

      const elapsed = Date.now() - startTime;
      const wait = Math.max(0, 1200 - elapsed);
      setTimeout(() => setIsLoading(false), wait);
    };
    checkAuth();
  }, []);

  const allMessages = [
    ...Object.values(messagesByChannel).flat(),
    ...Object.values(dmMessages).flat(),
  ];

  /* ========================= */
  /* ROUTES */
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b0c0e]">
      <AnimatePresence mode="wait">
        {isLoading && <SplashScreen key="splash" />}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* DISCORD */}
          <Route
            path="/discord/*"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <div className={`flex h-screen ${theme.background}`}>
                  <Sidebar
                    servers={servers}
                    activeServer={activeServer}
                    setActiveServer={(server) => {
                      setActiveServerId(server?._id || server?.id || null);
                      setActiveChannel(null);
                      // Only clear activeDM if switching to a server (not null/undefined which means DMs)
                      if (server) {
                        setActiveDM(null);
                      }
                    }}
                    addServer={addServer}
                    joinServer={joinServer}
                    updateServer={updateServer}
                    deleteServer={deleteServer}
                    leaveServer={leaveServer}
                    onUpdateStatus={updateStatus}
                    onUpdateCustomStatus={updateCustomStatus}
                    onThemeChange={changeTheme}
                    currentThemeKey={activeThemeName}
                    theme={theme}
                    userProfile={userProfile}
                    generateInvite={generateInvite}
                    notifications={notifications}
                    markAsRead={markNotificationAsRead}
                    deleteNotification={deleteNotification}
                    clearAllNotifications={clearAllNotifications}
                    onAcceptFriendRequest={acceptFriendRequest}
                    onDeclineFriendRequest={declineFriendRequest}
                  />

                  {activeServer && !activeDM && (
                    <ChannelList
                      activeServer={activeServer}
                      textChannels={textChannels}
                      voiceChannels={voiceChannels}
                      activeChannel={activeChannel}
                      setActiveChannel={setActiveChannel}
                      activeVoiceChannel={activeVoiceChannel}
                      joinVoiceChannel={joinVoiceChannel}
                      leaveVoiceChannel={leaveVoiceChannel}
                      addChannel={addChannel}
                      updateServer={updateServer}
                      updateChannel={updateChannel}
                      deleteChannel={deleteChannel}
                      deleteServer={deleteServer}
                      leaveServer={leaveServer}
                      userProfile={userProfile}
                      generateInvite={generateInvite}
                      theme={theme}
                    />
                  )}

                  {!activeServer && (
                    <DMList
                      friends={friends}
                      activeDM={activeDM}
                      setActiveDM={setActiveDM}
                      theme={theme}
                    />
                  )}

                  {activeVoiceChannel && !activeDM ? (
                    <VoiceChannelRoom
                      voiceChannel={activeVoiceChannel}
                      userProfile={userProfile}
                      onLeave={leaveVoiceChannel}
                      connectedUsers={connectedVoiceUsers}
                      socket={socket}
                    />
                  ) : (
                    (activeServer || activeDM) ? (
                      <ChatWindow
                        key={`chat-${activeChannel?._id || activeChannel?.id || activeDM?._id || activeDM?.id}`}
                        activeChannel={activeChannel}
                        activeDM={activeDM}
                        messages={
                          activeDM
                            ? dmMessages[activeDM._id || activeDM.id] || []
                            : messagesByChannel[activeChannel?._id || activeChannel?.id] || []
                        }
                        sendMessage={activeDM ? sendDMMessage : sendMessage}
                        editMessage={editMessage}
                        deleteMessage={deleteMessage}
                        reactToMessage={reactToMessage}
                        replyTarget={replyTarget}
                        setReplyTarget={setReplyTarget}
                        userProfile={userProfile}
                        friends={friends}
                        allMessages={allMessages}
                        channels={textChannels}
                      />
                    ) : (
                      <FriendsDashboard
                        friends={friends}
                        setActiveDM={setActiveDM}
                        userProfile={userProfile}
                        onAddFriend={sendFriendRequest}
                        notifications={notifications}
                        onAcceptFriendRequest={acceptFriendRequest}
                        onDeclineFriendRequest={declineFriendRequest}
                        blockedUsers={blockedUsers}
                        blockUser={blockUser}
                        unblockUser={unblockUser}
                      />
                    )
                  )}

                  {activeServer && !activeVoiceChannel && !activeDM && (
                    <MemberList
                      theme={theme}
                      members={activeServer?.members || []}
                      friends={friends}
                      userProfile={userProfile}
                      setActiveDM={(dm) => {
                        setActiveDM(dm);
                        setActiveServerId(null);
                      }}
                      setActiveChannel={setActiveChannel}
                    />
                  )}
                </div>
              </ProtectedRoute>
            }
          />

          {/* COMMUNITY */}
          <Route
            path="/community"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <Community userProfile={userProfile} />
              </ProtectedRoute>
            }
          />

          {/* ADMIN DASHBOARD */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <AdminDashboard userProfile={userProfile} />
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
          <Route path="/login" element={<PageTransition><Login setIsLoggedIn={setIsLoggedIn} setUserProfile={setUserProfile} /></PageTransition>} />
          <Route path="/registration" element={<PageTransition><Registration /></PageTransition>} />

          {/* INVITE */}
          <Route
            path="/invite/:serverId"
            element={
              <PageTransition>
                <InviteHandler isLoggedIn={isLoggedIn} joinServer={joinServer} />
              </PageTransition>
            }
          />

          {/* FALLBACK */}
          <Route
            path="*"
            element={
              isLoggedIn ? <Navigate to="/discord" /> : <Navigate to="/login" />
            }
          />
        </Routes>
      </AnimatePresence>

      {isLoggedIn && <ChatBot />}
    </div>
  );
}
