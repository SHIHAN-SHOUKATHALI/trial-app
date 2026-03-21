import { useState } from "react";
import { Plus, Settings, Link2, User, Users, MessageCircle, ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "./Toast";

import CreateServerModal from "../Pages/CreateServerModal";
import InviteModal from "../Pages/InviteModal";
import NotificationBell from "../Pages/NotificationBell";
import NotificationPanel from "../Pages/NotificationPanel";
import ServerSettingsModal from "../Pages/ServerSettingsModal";

export default function Sidebar({
  servers = [],
  activeServer,
  setActiveServer,
  addServer,
  joinServer,
  theme,
  userProfile,
  friends = [],
  notifications = [],
  markAsRead,
  deleteNotification,
  clearAllNotifications,
  generateInvite,
  updateServer,
  deleteServer,
  leaveServer,
  onUpdateStatus,
  onUpdateCustomStatus,
  currentThemeKey,
  onThemeChange,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showServerSettings, setShowServerSettings] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [customStatusInput, setCustomStatusInput] = useState(userProfile?.customStatus || "");

  const navigate = useNavigate();
  const toast = useToast();   // eslint-disable-line

  const statusColor = {
    online: "bg-green-500",
    idle: "bg-yellow-400",
    dnd: "bg-red-500",
    offline: "bg-gray-500",
    invisible: "bg-gray-400",
  };

  const handleStatusSelect = (stat) => {
    onUpdateStatus?.(stat);
    setShowStatusMenu(false);
    toast.show(`Status set to ${stat}`, "info");
  };

  const handleCustomStatusSubmit = (e) => {
    if (e.key === "Enter") {
      onUpdateCustomStatus?.(customStatusInput);
      setShowStatusMenu(false);
      toast.show("Custom status updated!", "success");
    }
  };

  const activeId = activeServer?._id || activeServer?.id;

  return (
    <>
      {/* ── SIDEBAR ─────────────────────────────────────────────── */}
      <motion.div
        className={`relative w-20 ${theme?.sidebar || "bg-[#0f0f0f]"} flex flex-col items-center py-3 gap-3 h-screen z-40`}
        initial={{ x: -80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      >
        {/* ── ZYRIX LOGO at the top ── */}
        <motion.div
          className="w-12 h-12 rounded-[15px] overflow-hidden mb-1 cursor-pointer flex-shrink-0"
          whileHover={{ scale: 1.12, boxShadow: "0 0 18px rgba(220,38,38,0.7)" }}
          whileTap={{ scale: 0.92 }}
          title="Zyrix"
          style={{ boxShadow: "0 0 8px rgba(220,38,38,0.3)" }}
        >
          <img
            src="/zyrix-logo-v3.jpg"
            alt="Zyrix Logo"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </motion.div>

        {/* Divider below logo */}
        <div style={{ width: 32, height: 2, borderRadius: 1, background: "rgba(255,255,255,0.08)", marginBottom: 2 }} />

        {/* DM button */}
        <motion.button
          onClick={() => setActiveServer(null)}
          className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 group ${!activeServer ? "bg-red-600 rounded-[15px]" : "bg-[#2a2a2a] hover:bg-red-600 hover:rounded-[15px]"
            }`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <MessageCircle size={22} className="text-white" />
          {/* ── Shared-layout active pill ── */}
          {!activeServer && (
            <motion.span
              layoutId="active-server-pill"
              style={{
                position: "absolute", left: -6, top: "50%",
                width: 4, height: 20, borderRadius: 2,
                background: "#fff", translateY: "-50%",
              }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <div className="absolute left-16 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Direct Messages
          </div>
        </motion.button>

        <div className="w-8 border-t border-gray-600 my-1" />

        {/* Server icons */}
        {servers.map((server) => {
          const isActive = activeId === (server._id || server.id);
          return (
            <motion.button
              key={server._id || server.id}
              onClick={() => setActiveServer(server)}
              className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 group ${isActive ? "bg-red-600 rounded-[15px]" : "bg-[#2a2a2a] hover:bg-red-600 hover:rounded-[15px]"
                }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {server.icon
                ? <img src={server.icon} alt={server.name} className="w-full h-full object-cover rounded-inherit" />
                : <span className="text-white font-bold text-lg">{server.name.charAt(0)}</span>
              }
              {/* Shared-layout active pill glides between servers */}
              {isActive && (
                <motion.span
                  layoutId="active-server-pill"
                  style={{
                    position: "absolute", left: -6, top: "50%",
                    width: 4, height: 20, borderRadius: 2,
                    background: "#fff", translateY: "-50%",
                  }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <div className="absolute left-16 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                {server.name}
              </div>
            </motion.button>
          );
        })}

        {/* Create server */}
        <motion.button
          onClick={() => setShowCreateModal(true)}
          className="w-12 h-12 bg-[#2a2a2a] rounded-full flex items-center justify-center text-green-500 hover:bg-green-500 hover:text-white transition-all duration-300"
          whileHover={{ scale: 1.1, borderRadius: "15px" }}
          whileTap={{ scale: 0.9 }}
          title="Create Server"
        >
          <Plus size={24} />
        </motion.button>

        {/* Join / invite */}
        <motion.button
          onClick={() => setShowInviteModal(true)}
          className="relative w-12 h-12 bg-[#2a2a2a] rounded-full flex items-center justify-center text-blue-400 hover:bg-blue-500 hover:text-white hover:rounded-[15px] transition-all duration-300 group"
          whileHover={{ scale: 1.1, borderRadius: "15px" }}
          whileTap={{ scale: 0.9 }}
          title="Join / Invite to Server"
        >
          <Link2 size={22} />
          {/* Tooltip */}
          <span className="absolute left-full ml-3 whitespace-nowrap bg-black text-white text-xs font-semibold px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
            Join / Invite
          </span>
        </motion.button>

        {/* ── BOTTOM ACTIONS ─────────────────────────────────────── */}
        <div className="mt-auto mb-4 flex flex-col items-center gap-3">
          <motion.button
            onClick={() => navigate("/community")}
            className="relative w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white hover:bg-red-700"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Community"
          >
            <Users size={20} />
          </motion.button>

          <NotificationBell notifications={notifications} onClick={() => setShowNotifications((p) => !p)} />

          {/* Admin Dashboard link — admins only */}
          {userProfile?.role === "admin" && (
            <motion.button
              onClick={() => navigate("/admin")}
              className="relative w-12 h-12 bg-red-900/40 rounded-full flex items-center justify-center text-red-400 hover:bg-red-700 hover:text-white border border-red-600/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Moderation Dashboard"
            >
              <ShieldAlert size={20} />
            </motion.button>
          )}

          {/* Avatar + status menu */}
          <div className="relative">
            <motion.button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className="relative w-12 h-12 bg-[#2a2a2a] rounded-full flex items-center justify-center hover:bg-red-600/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {userProfile?.avatar
                ? <img src={userProfile.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
                : <User size={20} className="text-white" />
              }
              <span className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-[#0f0f0f] ${statusColor[userProfile?.status || "online"]}`} />
            </motion.button>

            {/* Status menu */}
            <AnimatePresence>
              {showStatusMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: 8 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className="absolute bottom-14 left-0 w-48 bg-[#18191c] rounded-md shadow-xl border border-gray-800 p-2 z-50"
                >
                  <div className="px-2 py-1 mb-2 bg-[#00000040] rounded border border-white/5">
                    <div className="text-[9px] text-gray-500 font-bold uppercase tracking-tight">Your ID</div>
                    <div className="text-xs text-green-500 font-mono font-bold">{userProfile?.uniqueId || "Z-000000"}</div>
                  </div>
                  <div className="text-[10px] text-gray-400 font-bold mb-2 uppercase px-2">Set Status</div>
                  {[
                    { key: "online", label: "Online", cls: "bg-green-500" },
                    { key: "idle", label: "Idle", cls: "bg-yellow-400" },
                    { key: "invisible", label: "Invisible", cls: "bg-gray-400" },
                  ].map(({ key, label, cls }) => (
                    <button key={key} onClick={() => handleStatusSelect(key)}
                      className="w-full flex items-center gap-2 p-2 hover:bg-[#4752c4] rounded text-white text-sm transition text-left"
                    >
                      <div className={`w-2.5 h-2.5 rounded-full ${cls}`} /> {label}
                    </button>
                  ))}

                  <div className="h-[1px] bg-gray-700 my-2 mx-1" />
                  <div className="px-2 pb-1">
                    <div className="text-[10px] text-gray-400 font-bold mb-2 uppercase">Custom Status</div>
                    <input
                      className="w-full bg-[#1e1f22] text-white text-xs p-2 rounded outline-none border border-transparent focus:border-red-600/50"
                      placeholder="What's on your mind?"
                      value={customStatusInput}
                      onChange={(e) => setCustomStatusInput(e.target.value)}
                      onKeyDown={handleCustomStatusSubmit}
                    />
                    <p className="text-[9px] text-gray-500 mt-1">Press Enter to save</p>
                  </div>

                  <div className="h-[1px] bg-gray-700 my-2 mx-1" />
                  <div className="px-2 pb-1 text-left">
                    <div className="text-[10px] text-gray-400 font-bold mb-2 uppercase">Theme</div>
                    <div className="grid grid-cols-2 gap-1">
                      {["dark", "light", "midnight", "rose"].map((t) => (
                        <button key={t} onClick={() => onThemeChange?.(t)}
                          className={`text-[10px] p-1 rounded border capitalize transition ${currentThemeKey === t
                            ? "bg-red-600 border-red-500 text-white"
                            : "bg-[#2a2a2a] border-gray-700 text-gray-300 hover:border-gray-500"
                            }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="h-[1px] bg-gray-700 my-2 mx-1" />
                  <button
                    onClick={() => { navigate("/profile"); setShowStatusMenu(false); }}
                    className="w-full flex items-center gap-2 p-2 hover:bg-gray-700 rounded text-white text-sm transition text-left"
                  >
                    Edit Profile Details
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Settings */}
          <motion.button
            onClick={() => navigate("/profile")}
            className="w-12 h-12 bg-[#2a2a2a] rounded-full flex items-center justify-center text-gray-400 hover:text-red-500"
            whileHover={{ scale: 1.05, rotate: 30 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Settings size={20} />
          </motion.button>
        </div>
      </motion.div>

      {/* Overlays */}
      {showNotifications && (
        <NotificationPanel
          notifications={notifications}
          markAsRead={markAsRead}
          deleteNotification={deleteNotification}
          clearAllNotifications={clearAllNotifications}
          onClose={() => setShowNotifications(false)}
          onAcceptFriendRequest={onAcceptFriendRequest}
          onDeclineFriendRequest={onDeclineFriendRequest}
        />
      )}
      {showCreateModal && (
        <CreateServerModal show={showCreateModal} onClose={() => setShowCreateModal(false)} addServer={addServer} onCreate={addServer} />
      )}
      {showInviteModal && (
        <InviteModal show={showInviteModal} onClose={() => setShowInviteModal(false)} servers={servers} joinServer={joinServer} friends={friends} />
      )}
      {showServerSettings && activeServer && (
        <ServerSettingsModal
          server={activeServer}
          onClose={() => setShowServerSettings(false)}
          onSave={updateServer}
          onDelete={deleteServer}
          onLeave={leaveServer}
          userProfile={userProfile}
          generateInvite={generateInvite}
        />
      )}
    </>
  );
}
