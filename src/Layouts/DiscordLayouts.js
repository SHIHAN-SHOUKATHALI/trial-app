import React from "react";

import Sidebar from "../Pages/Sidebar";
import Channellist from "../Pages/Channellist";
import Chatwindow from "../Pages/Chatwindow";
import Memberlist from "../Pages/Memberlist";

export default function DiscordLayout({
  servers = [],
  activeServer,
  setActiveServer,
  userProfile,
  notifications = [],
  friends = [],
  children,
}) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#1e1f22]">
      
      {/* LEFT SIDEBAR */}
      <Sidebar
        servers={servers}
        activeServer={activeServer}
        setActiveServer={setActiveServer}
        userProfile={userProfile}
        notifications={notifications}
        friends={friends}
      />

      {/* MAIN CONTENT */}
      <div className="flex flex-1 overflow-hidden">
        {children}
      </div>

    </div>
  );
}
