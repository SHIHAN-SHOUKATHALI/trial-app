import React, { useState } from "react";
import { FaBell, FaQuestionCircle, FaUserCircle } from "react-icons/fa";
import NotificationPanel from "./NotificationPanel";

export default function Navbar({
  notifications = [],
  markNotificationAsRead,
  clearNotifications,
  activeChannel,
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="discord-navbar bg-[#36393f] border-b border-[#202225] px-4 py-3 flex items-center justify-between">
      {/* Left */}
      <div className="nav-left flex items-center gap-2">
        <FaBell className="discord-logo text-2xl text-red-500" /> {/* Reverting to icon, using Bell as a placeholder brand icon or keeping red theme */}
        <span className="server-name text-white font-bold ml-1">Zyrix</span>
      </div>

      {/* Center */}
      <div className="nav-center">
        <span className="channel-name text-gray-300 font-medium bg-[#202225] px-3 py-1 rounded-full text-sm">
          {activeChannel ? `# ${activeChannel.name}` : "Select a channel"}
        </span>
      </div>

      {/* Right */}
      <div className="nav-right flex items-center gap-4">
        <input
          id="navbar-search"
          name="navbarSearch"
          type="text"
          placeholder="Search"
          className="search-input bg-[#202225] text-white px-3 py-1.5 rounded-lg text-sm placeholder-gray-500 outline-none focus:ring-1 focus:ring-red-600/50 transition-all w-48"
        />
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative text-gray-400 hover:text-white transition-colors p-1"
          >
            <FaBell className="nav-icon text-xl" />
            {notifications.some((n) => !n.read) && (
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-600 rounded-full border-2 border-[#36393f]" />
            )}
          </button>
          {showNotifications && (
            <NotificationPanel
              notifications={notifications}
              markNotificationAsRead={markNotificationAsRead}
              clearNotifications={clearNotifications}
              onClose={() => setShowNotifications(false)}
            />
          )}
        </div>
        <FaQuestionCircle className="nav-icon text-gray-400 hover:text-white cursor-pointer text-xl transition-colors" />
        <FaUserCircle className="profile-icon text-gray-400 hover:text-white cursor-pointer text-2xl transition-colors" />
      </div>
    </div>
  );
}
