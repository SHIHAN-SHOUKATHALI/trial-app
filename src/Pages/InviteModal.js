import React, { useState } from "react";
import { X, Plus } from "lucide-react";

export default function InviteModal({
  show,
  onClose,
  servers,
  joinServer,
  friends = [],
}) {
  const [inviteLink, setInviteLink] = useState("");
  const [selectedFriends, setSelectedFriends] = useState([]);

  if (!show) return null;

  /* ========================= */
  /* JOIN SERVER BY LINK */
  /* ========================= */
  const handleJoinServer = async () => {
    if (!inviteLink.trim()) return alert("Enter a valid invite link!");

    try {
      // Extract serverId from link (assuming format: http://host/invite/SERVER_ID)
      const parts = inviteLink.split("/");
      const serverId = parts[parts.length - 1];

      if (!serverId) throw new Error("Invalid link format");

      await joinServer(serverId);
      alert("Joined server successfully!");
      setInviteLink("");
      onClose();
    } catch (err) {
      console.error("Join modal error:", err);
      alert("Failed to join. Make sure the link is correct.");
    }
  };

  /* ========================= */
  /* INVITE FRIENDS TO SERVER */
  /* ========================= */
  const handleSendInvites = () => {
    if (!selectedFriends.length) return alert("Select friends to invite!");
    alert(`Invites sent to: ${selectedFriends.map(f => f.username).join(", ")}`);
    setSelectedFriends([]);
    onClose();
  };

  const toggleFriend = (friend) => {
    if (selectedFriends.includes(friend)) {
      setSelectedFriends((prev) => prev.filter((f) => f !== friend));
    } else {
      setSelectedFriends((prev) => [...prev, friend]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#1a1a1a] w-96 rounded-lg p-4 border border-red-600/30">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-white font-semibold">Server Invitations</h2>
          <X size={18} className="text-gray-400 cursor-pointer" onClick={onClose} />
        </div>

        {/* JOIN SERVER */}
        <div className="mb-4">
          <p className="text-gray-400 text-sm mb-1">Join a server via invite link</p>
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 bg-[#2a2a2a] text-white text-sm p-2 rounded outline-none border border-red-600/20 placeholder-gray-500"
              placeholder="Enter invite link"
              value={inviteLink}
              onChange={(e) => setInviteLink(e.target.value)}
            />
            <button
              className="bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700 transition"
              onClick={handleJoinServer}
            >
              Join
            </button>
          </div>
        </div>

        <hr className="border-gray-700 my-4" />

        {/* INVITE FRIENDS */}
        <div>
          <p className="text-gray-400 text-sm mb-2">Invite friends to server</p>
          <div className="max-h-48 overflow-y-auto border border-red-600/30 rounded p-2 mb-2 bg-[#2a2a2a]/30">
            {friends.map((f) => (
              <div
                key={f._id || f.id}
                className={`flex items-center justify-between p-2 rounded cursor-pointer ${selectedFriends.includes(f) ? "bg-red-600/30" : "hover:bg-red-900/10"
                  }`}
                onClick={() => toggleFriend(f)}
              >
                <span className="text-white text-sm">{f.username}</span>
                {selectedFriends.includes(f) && <Plus size={16} className="text-red-500" />}
              </div>
            ))}
          </div>
          <button
            className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
            onClick={handleSendInvites}
          >
            Send Invites
          </button>
        </div>
      </div>
    </div>
  );
}
