import { useState } from "react";
import { Plus, Settings, Info, User, Cog } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
  updateServer, // NEW
  deleteServer, // NEW
  theme,
  userProfile,
  friends = [],

  /* 🔔 NOTIFICATION PROPS */
  notifications = [],
  markAsRead,
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [serverSettings, setServerSettings] = useState(null); // NEW

  const navigate = useNavigate();

  const statusColor = {
    online: "bg-green-500",
    offline: "bg-red-500",
    idle: "bg-yellow-400",
    invisible: "bg-gray-500",
  };

  return (
    <>
      {/* ========================= */}
      {/* SIDEBAR */}
      {/* ========================= */}
      <div
        className={`relative w-20 ${theme?.sidebar || "bg-[#0f0f0f]"} 
        flex flex-col items-center py-3 gap-3 h-screen`}
      >
        {/* ========================= */}
        {/* SERVERS */}
        {/* ========================= */}
        {servers.map((server) => (
          <div key={server.id} className="relative group w-12 h-12">
            <button
              onClick={() => setActiveServer(server)}
              className={`relative w-12 h-12 rounded-full cursor-pointer 
              flex items-center justify-center overflow-hidden transition-all
              ${
                activeServer?.id === server.id
                  ? "ring-2 ring-red-500 bg-red-600"
                  : "bg-[#2a2a2a] hover:rounded-2xl hover:bg-red-700/50"
              }`}
              title={server.name}
            >
              {server.icon ? (
                <img
                  src={server.icon}
                  alt={server.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white font-bold">{server.name?.[0]}</span>
              )}
            </button>

            {/* ⚙️ Server Settings Button on hover */}
            <button
              onClick={() => setServerSettings(server)}
              className="absolute top-0 right-0 w-5 h-5 bg-gray-700 rounded-full flex items-center justify-center text-white text-xs opacity-0 group-hover:opacity-100 hover:bg-gray-600 transition"
              title="Server Settings"
            >
              <Cog size={12} />
            </button>
          </div>
        ))}

        {/* DIVIDER */}
        <div className="w-8 border-t border-gray-600 my-2" />

        {/* CREATE SERVER */}
        <button
          onClick={() => setShowCreateModal(true)}
          className="w-12 h-12 bg-[#2a2a2a] rounded-full 
          flex items-center justify-center text-red-500 
          hover:bg-red-600 hover:text-white transition"
          title="Create Server"
        >
          <Plus />
        </button>

        {/* JOIN / INVITE SERVER */}
        <button
          onClick={() => setShowInviteModal(true)}
          className="w-12 h-12 bg-[#313338] rounded-full 
          flex items-center justify-center text-red-500 
          hover:bg-red-600 hover:text-white transition"
          title="Join / Invite"
        >
          +
        </button>

        {/* ========================= */}
        {/* BOTTOM ACTIONS */}
        {/* ========================= */}
        <div className="mt-auto mb-4 flex flex-col items-center gap-3">
          {/* 🔔 NOTIFICATION BELL */}
          <NotificationBell
            notifications={notifications}
            onClick={() => setShowNotifications((prev) => !prev)}
          />

          {/* PROFILE */}
          <button
            onClick={() => navigate("/profile")}
            className="relative w-12 h-12 bg-[#2a2a2a] rounded-full 
            flex items-center justify-center hover:bg-red-600/30 transition"
          >
            {userProfile?.avatar ? (
              <img
                src={userProfile.avatar}
                alt="avatar"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User size={20} className="text-white" />
            )}
            <span
              className={`absolute bottom-1 right-1 w-3 h-3 rounded-full 
              border-2 border-[#0f0f0f]
              ${statusColor[userProfile?.status || "online"]}`}
            />
          </button>

          {/* SETTINGS */}
          <button
            onClick={() => setShowSettings((p) => !p)}
            className="w-12 h-12 bg-[#2a2a2a] rounded-full 
            flex items-center justify-center text-gray-400 
            hover:text-red-500 hover:bg-red-600/20 transition"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* ========================= */}
      {/* NOTIFICATION PANEL */}
      {/* ========================= */}
      {showNotifications && (
        <NotificationPanel
          notifications={notifications}
          markAsRead={markAsRead}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {/* CREATE SERVER MODAL */}
      {showCreateModal && (
        <CreateServerModal
          onClose={() => setShowCreateModal(false)}
          onCreate={addServer}
        />
      )}

      {/* INVITE / JOIN SERVER MODAL */}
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
        <div className="fixed bottom-24 left-24 w-64 
        bg-[#1a1a1a] p-4 rounded-lg shadow-xl z-50 border border-red-600/30">
          <h2 className="font-semibold text-white text-lg mb-3">
            Settings
          </h2>
          <button
            className="w-full flex items-center gap-2 text-gray-300 
            hover:text-white py-2 px-2 rounded hover:bg-red-900/20"
            onClick={() => {
              setShowAbout(true);
              setShowSettings(false);
            }}
          >
            <Info size={16} /> About
          </button>
          <button
            className="w-full text-left text-gray-300 
            hover:text-white py-2 px-2 rounded hover:bg-red-900/20 mt-2"
            onClick={() => setShowSettings(false)}
          >
            Close
          </button>
        </div>
      )}

      {/* ABOUT MODAL */}
      {showAbout && (
        <div className="fixed bottom-24 left-24 w-72 
        bg-[#1a1a1a] p-4 rounded-lg shadow-xl z-50 border border-red-600/30">
          <h2 className="text-white font-bold text-lg mb-2">
            About This App
          </h2>
          <p className="text-gray-300 text-sm">
            Discord Clone built with React & Tailwind CSS.
          </p>
          <p className="text-gray-400 text-sm mt-1">
            Developer: <span className="text-white">Shiahn</span>
          </p>
          <button
            className="mt-4 w-full text-gray-300 
            hover:text-white py-2 rounded hover:bg-red-900/20"
            onClick={() => setShowAbout(false)}
          >
            Close
          </button>
        </div>
      )}

      {/* ========================= */}
      {/* SERVER SETTINGS MODAL */}
      {/* ========================= */}
      {serverSettings && (
        <ServerSettingsModal
          server={serverSettings}
          onClose={() => setServerSettings(null)}
          onSave={updateServer} // Pass updated server
          onDelete={deleteServer} // Delete server
        />
      )}
    </>
  );
}
