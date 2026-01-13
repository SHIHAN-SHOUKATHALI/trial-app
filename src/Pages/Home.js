import React, { useState } from "react";

import DiscordLayout from "../Layouts/DiscordLayouts";
import HomeFeed from "../Pages/HomeFeed";
import Chatwindow from "../Pages/Chatwindow";
import Channellist from "../Pages/Channellist";
import Memberlist from "../Pages/Memberlist";

export default function Home() {
  const [activeServer, setActiveServer] = useState(null);

  // ✅ TEMP MOCK DATA (REQUIRED)
  const servers = [
    { id: 1, name: "Community" },
    { id: 2, name: "Developers" },
  ];

  const userProfile = {
    name: "Shiahn",
    status: "online",
  };

  return (
    <DiscordLayout
      servers={servers}
      activeServer={activeServer}
      setActiveServer={setActiveServer}
      userProfile={userProfile}
      notifications={[]}
      friends={[]}
    >
      {activeServer ? (
        <>
          <Channellist server={activeServer} />
          <Chatwindow server={activeServer} />
          <Memberlist server={activeServer} />
        </>
      ) : (
        <HomeFeed />
      )}
    </DiscordLayout>
  );
}
