import { useState } from "react";
import { X, Upload, Plus } from "lucide-react";

export default function ServerSettingsModal({
  server,
  onClose,
  onSave,
  onDelete,
  generateInvite, // function passed from App.js to create invite
}) {
  const [name, setName] = useState(server.name);
  const [icon, setIcon] = useState(server.icon || "");
  const [invites, setInvites] = useState(server.invites || []);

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
      onDelete(server.id);
      onClose();
    }
  };

  /* ========================= */
  /* GENERATE INVITE LINK */
  /* ========================= */
  const handleGenerateInvite = () => {
    const link = generateInvite(server.id); // returns new link
    const newInvite = { link, expiration: new Date(Date.now() + 24 * 3600 * 1000) };
    setInvites((prev) => [...prev, newInvite]);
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
          <label className="w-20 h-20 rounded-full bg-[#1e1f22] flex items-center justify-center cursor-pointer overflow-hidden">
            {icon ? (
              <img src={icon} alt="icon" className="w-full h-full object-cover" />
            ) : (
              <Upload size={20} className="text-gray-400" />
            )}
            <input hidden type="file" onChange={handleIconUpload} />
          </label>
        </div>

        {/* SERVER NAME */}
        <label className="text-xs text-gray-400 font-semibold">SERVER NAME</label>
        <input
          className="w-full bg-[#1e1f22] p-2 rounded mt-1 mb-4 text-white focus:outline-none"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* INVITE LINKS */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-semibold">INVITE LINKS</span>
            <button
              onClick={handleGenerateInvite}
              className="flex items-center gap-1 text-green-400 text-xs hover:text-green-300"
            >
              <Plus size={14} /> Create
            </button>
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
                <span className="truncate">{i.link}</span>
                <span className="text-gray-400 ml-2 text-[10px]">
                  Exp: {new Date(i.expiration).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* SAVE BUTTON */}
        <button
          onClick={handleSave}
          className="w-full bg-[#5865f2] py-2 rounded mb-3 hover:bg-[#4752c4] transition"
        >
          Save Changes
        </button>

        {/* DELETE SERVER */}
        <button
          onClick={handleDelete}
          className="w-full bg-red-600 py-2 rounded hover:bg-red-700 transition"
        >
          Delete Server
        </button>
      </div>
    </div>
  );
}
