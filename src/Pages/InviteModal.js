import React, { useState } from "react";
import { X, Plus } from "lucide-react";

export default function InviteModal({
  show,
  onClose,
  servers,
  addServer,
  friends = [],
}) {
  const [inviteLink, setInviteLink] = useState("");
  const [selectedFriends, setSelectedFriends] = useState([]);

  if (!show) return null;

  /* ========================= */
  /* JOIN SERVER BY LINK */
  /* ========================= */
  const handleJoinServer = () => {
    if (!inviteLink.trim()) return alert("Enter a valid invite link!");
    
    // Fake server creation from link
    const newServer = {
      id: Date.now(),
      name: `Server ${Math.floor(Math.random() * 1000)}`,
      channels: [{ id: 1, name: "general", type: "text" }],
    };
    addServer(newServer);
    alert("Joined server successfully!");
    setInviteLink("");
    onClose();
  };

  /* ========================= */
  /* INVITE FRIENDS TO SERVER */
  /* ========================= */
  const handleSendInvites = () => {
    if (!selectedFriends.length) return alert("Select friends to invite!");
    alert(`Invites sent to: ${selectedFriends.map(f => f.name).join(", ")}`);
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
      <div className="bg-[#2f3136] w-96 rounded-lg p-4">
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
              className="flex-1 bg-[#40444b] text-white text-sm p-2 rounded outline-none"
              placeholder="Enter invite link"
              value={inviteLink}
              onChange={(e) => setInviteLink(e.target.value)}
            />
            <button
              className="bg-indigo-500 text-white px-3 py-2 rounded hover:bg-indigo-600"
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
          <div className="max-h-48 overflow-y-auto border border-gray-700 rounded p-2 mb-2">
            {friends.map((f) => (
              <div
                key={f.id}
                className={`flex items-center justify-between p-2 rounded cursor-pointer ${
                  selectedFriends.includes(f) ? "bg-[#5865f2]/30" : ""
                }`}
                onClick={() => toggleFriend(f)}
              >
                <span className="text-white text-sm">{f.name}</span>
                {selectedFriends.includes(f) && <Plus size={16} className="text-indigo-400" />}
              </div>
            ))}
          </div>
          <button
            className="w-full bg-indigo-500 text-white py-2 rounded hover:bg-indigo-600"
            onClick={handleSendInvites}
          >
            Send Invites
          </button>
        </div>
      </div>
    </div>
  );
}
