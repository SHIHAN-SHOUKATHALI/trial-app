import { useState } from "react";
import { Plus, Settings, Info, User, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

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
  theme,
  userProfile,
  friends = [],
  notifications = [],
  markAsRead,
  generateInvite,
  updateServer,
  deleteServer,
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showServerSettings, setShowServerSettings] = useState(false);

  const navigate = useNavigate();

  const statusColor = {
    online: "bg-green-500",
    offline: "bg-red-500",
    idle: "bg-yellow-400",
    invisible: "bg-gray-500",
  };

  return (
    <>
      {/* SIDEBAR */}
      <motion.div
        className={`relative w-20 ${theme?.sidebar || "bg-[#202225]"} flex flex-col items-center py-3 gap-3 h-screen z-40`}
        initial={{ x: -80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      >
        <div className="w-8 border-t border-gray-600 my-2" />

        {/* SERVERS */}
        {servers.map((server) => (
          <motion.button
            key={server.id}
            onClick={() => setActiveServer(server)}
            className={`relative w-12 h-12 rounded-full
            flex items-center justify-center overflow-hidden
            ${activeServer?.id === server.id ? "ring-2 ring-white bg-[#5865f2]" : "bg-[#313338] hover:rounded-2xl hover:bg-indigo-500/50"}`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            title={server.name}
          >
            {server.icon ? (
              <img src={server.icon} alt={server.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-bold">{server.name?.[0]}</span>
            )}
          </motion.button>
        ))}

        <div className="w-8 border-t border-gray-600 my-2" />

        {/* CREATE SERVER */}
        <motion.button
          onClick={() => setShowCreateModal(true)}
          className="w-12 h-12 bg-[#313338] rounded-full flex items-center justify-center text-green-400 hover:bg-green-500 hover:text-white"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          title="Create Server"
        >
          <Plus />
        </motion.button>

        {/* INVITE */}
        <motion.button
          onClick={() => setShowInviteModal(true)}
          className="w-12 h-12 bg-[#313338] rounded-full flex items-center justify-center text-indigo-400 hover:bg-indigo-500 hover:text-white"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          title="Invite"
        >
          +
        </motion.button>

        {/* BOTTOM ACTIONS */}
        <div className="mt-auto mb-4 flex flex-col items-center gap-3">
          {/* COMMUNITY BUTTON */}
          <motion.button
            onClick={() => navigate("/community")}
            className="relative w-12 h-12 bg-[#5865f2] rounded-full flex items-center justify-center text-white hover:bg-[#4752c4]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Community"
          >
            <Users size={20} />
          </motion.button>

          {/* NOTIFICATIONS */}
          <NotificationBell
            count={notifications.filter((n) => !n.read).length}
            onClick={() => setShowNotifications((p) => !p)}
          />

          {/* PROFILE */}
          <motion.button
            onClick={() => navigate("/profile")}
            className="relative w-12 h-12 bg-[#313338] rounded-full flex items-center justify-center hover:bg-[#40444b]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {userProfile?.avatar ? (
              <img src={userProfile.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
            ) : (
              <User size={20} className="text-white" />
            )}

            <span
              className={`absolute bottom-1 right-1 w-3 h-3 rounded-full border-2 border-[#202225] ${
                statusColor[userProfile?.status || "online"]
              }`}
            />
          </motion.button>

          {/* SETTINGS */}
          <motion.button
            onClick={() => setShowSettings((p) => !p)}
            className="w-12 h-12 bg-[#313338] rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#40444b]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Settings size={20} />
          </motion.button>
        </div>
      </motion.div>

      {/* NOTIFICATION PANEL */}
      {showNotifications && (
        <NotificationPanel
          notifications={notifications}
          markAsRead={markAsRead}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {/* CREATE SERVER MODAL */}
      {showCreateModal && (
        <CreateServerModal onClose={() => setShowCreateModal(false)} onCreate={addServer} />
      )}

      {/* INVITE MODAL */}
      {showInviteModal && (
        <InviteModal
          show={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          servers={servers}
          addServer={addServer}
          friends={friends}
        />
      )}

      {/* SETTINGS POPOVER */}
      {showSettings && (
        <div className="fixed bottom-24 left-24 w-64 bg-[#2f3136] p-4 rounded-lg shadow-xl z-50">
          <h2 className="font-semibold text-white text-lg mb-3">Settings</h2>

          {activeServer && (
            <button
              className="w-full flex items-center gap-2 text-gray-300 hover:text-white py-2 px-2 rounded hover:bg-[#40444b]"
              onClick={() => {
                setShowServerSettings(true);
                setShowSettings(false);
              }}
            >
              <Settings size={16} /> Server Settings
            </button>
          )}

          <button
            className="w-full flex items-center gap-2 text-gray-300 hover:text-white py-2 px-2 rounded hover:bg-[#40444b] mt-2"
            onClick={() => {
              setShowAbout(true);
              setShowSettings(false);
            }}
          >
            <Info size={16} /> About
          </button>

          <button
            className="w-full text-left text-gray-300 hover:text-white py-2 px-2 rounded hover:bg-[#40444b] mt-2"
            onClick={() => setShowSettings(false)}
          >
            Close
          </button>
        </div>
      )}

      {/* SERVER SETTINGS MODAL */}
      {showServerSettings && activeServer && (
        <ServerSettingsModal
          server={activeServer}
          onClose={() => setShowServerSettings(false)}
          onSave={updateServer}
          onDelete={deleteServer}
          generateInvite={generateInvite}
        />
      )}

      {/* ABOUT MODAL */}
      {showAbout && (
        <div className="fixed bottom-24 left-24 w-72 bg-[#2f3136] p-4 rounded-lg shadow-xl z-50">
          <h2 className="text-white font-bold text-lg mb-2">About This App</h2>

          <p className="text-gray-300 text-sm"></p>

          <p className="text-gray-400 text-sm mt-1">
            Developer: <span className="text-white">Shihan</span>
          </p>

          <button
            className="mt-4 w-full text-gray-300 hover:text-white py-2 rounded hover:bg-[#40444b]"
            onClick={() => setShowAbout(false)}
          >
            Close
          </button>
        </div>
      )}
    </>
  );
}
