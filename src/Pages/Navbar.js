import React from "react";
import { FaDiscord, FaBell, FaQuestionCircle, FaUserCircle } from "react-icons/fa";

export default function Navbar() {
  return (
    <div className="discord-navbar">
      {/* Left */}
      <div className="nav-left">
        <FaDiscord className="discord-logo" />
        <span className="server-name">My Server</span>
      </div>

      {/* Center */}
      <div className="nav-center">
        <span className="channel-name"># general</span>
      </div>

      {/* Right */}
      <div className="nav-right">
        <input
          type="text"
          placeholder="Search"
          className="search-input"
        />
        <FaBell className="nav-icon" />
        <FaQuestionCircle className="nav-icon" />
        <FaUserCircle className="profile-icon" />
      </div>
    </div>
  );
}
