import { useState } from "react";
import { X, Upload, Plus, Copy, Check, Shield } from "lucide-react";
import RolesModal from "./RolesModal";

export default function ServerSettingsModal({
  server,
  onClose,
  onSave,
  onDelete,
  onLeave,
  userProfile,
  generateInvite, // function passed from App.js to create invite
}) {
  const [name, setName] = useState(server.name);
  const [icon, setIcon] = useState(server.icon || "");
  const [invites, setInvites] = useState(server.invites || []);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [showRoles, setShowRoles] = useState(false);

  const isOwner = String(server.owner?._id || server.owner) === String(userProfile?._id || userProfile?.id);

  /* ========================= */
  /* ICON UPLOAD */
  /* ========================= */
  const handleIconUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => setIcon(reader.result);
    reader.readAsDataURL(file);
  };

  /* ========================= */
  /* SAVE SERVER DETAILS */
  /* ========================= */
  const handleSave = () => {
    if (!name.trim()) return alert("Server name cannot be empty.");
    onSave({ ...server, name, icon, invites });
    onClose();
  };

  /* ========================= */
  /* DELETE SERVER */
  /* ========================= */
  const handleDelete = () => {
    if (window.confirm(`Delete "${server.name}"? This action cannot be undone.`)) {
      onDelete(server._id || server.id);
      onClose();
    }
  };

  /* ========================= */
  /* LEAVE SERVER */
  /* ========================= */
  const handleLeave = () => {
    if (window.confirm(`Leave "${server.name}"?`)) {
      onLeave(server._id || server.id);
      onClose();
    }
  };

  /* ========================= */
  /* GENERATE INVITE LINK */
  /* ========================= */
  const handleGenerateInvite = () => {
    const link = generateInvite(server._id || server.id); // returns new link
    const newInvite = { link, expiration: new Date(Date.now() + 24 * 3600 * 1000) };
    setInvites((prev) => [...prev, newInvite]);
  };

  /* ========================= */
  /* COPY INVITE LINK */
  /* ========================= */
  const handleCopyLink = (link, idx) => {
    navigator.clipboard.writeText(link);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#2b2d31] w-[440px] rounded-lg p-6 text-white relative">

        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <X size={20} />
        </button>

        {/* TITLE */}
        <h2 className="text-xl font-bold mb-4">Server Settings</h2>

        {/* SERVER ICON */}
        <div className="flex justify-center mb-4">
          <label htmlFor="server-settings-icon" className="w-20 h-20 rounded-full bg-[#1e1f22] flex items-center justify-center cursor-pointer overflow-hidden">
            {icon ? (
              <img src={icon} alt="icon" className="w-full h-full object-cover" />
            ) : (
              <Upload size={20} className="text-gray-400" />
            )}
            <input id="server-settings-icon" name="serverSettingsIcon" hidden type="file" onChange={handleIconUpload} />
          </label>
        </div>

        {/* SERVER NAME */}
        <label htmlFor="server-settings-name" className="text-xs text-gray-400 font-semibold">SERVER NAME</label>
        <input
          id="server-settings-name"
          name="serverSettingsName"
          className="w-full bg-[#1e1f22] p-2 rounded mt-1 mb-4 text-white focus:outline-none"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!isOwner}
        />

        {/* INVITE LINKS */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-semibold">INVITE LINKS</span>
            {isOwner && (
              <button
                onClick={handleGenerateInvite}
                className="flex items-center gap-1 text-green-400 text-xs hover:text-green-300"
              >
                <Plus size={14} /> Create
              </button>
            )}
          </div>
          <div className="max-h-32 overflow-y-auto">
            {invites.length === 0 && (
              <p className="text-gray-500 text-xs">No invites yet.</p>
            )}
            {invites.map((i, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between mb-1 text-xs bg-[#1e1f22] p-2 rounded"
              >
                <span className="truncate flex-1">{i.link}</span>
                <button
                  onClick={() => handleCopyLink(i.link, idx)}
                  className="ml-2 text-gray-400 hover:text-white transition"
                  title="Copy invite link"
                >
                  {copiedIndex === idx ? (
                    <Check size={14} className="text-green-400" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
                <span className="text-gray-400 ml-2 text-[10px] whitespace-nowrap">
                  Exp: {new Date(i.expiration).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* OPEN ROLES SETTINGS */}
        {isOwner && (
          <button
            onClick={() => setShowRoles(true)}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600/20 text-indigo-400 py-2 rounded mb-4 hover:bg-indigo-600/40 transition border border-indigo-500/30"
          >
            <Shield size={16} /> Roles & Permissions
          </button>
        )}

        {/* SAVE BUTTON */}
        {isOwner && (
          <button
            onClick={handleSave}
            className="w-full bg-red-600 py-2 rounded mb-3 hover:bg-red-700 transition text-white"
          >
            Save Changes
          </button>
        )}

        {/* DELETE / LEAVE SERVER BUTTON */}
        <button
          onClick={isOwner ? handleDelete : handleLeave}
          className="w-full bg-[#1e1f22] text-red-500 py-2 rounded hover:bg-red-900/40 hover:text-red-400 transition"
        >
          {isOwner ? "Delete Server" : "Leave Server"}
        </button>

        {showRoles && (
          <RolesModal
            server={server}
            userProfile={userProfile}
            onClose={() => setShowRoles(false)}
            onServerUpdate={(updates) => onSave({ ...server, ...updates })}
          />
        )}
      </div>
    </div>
  );
}
