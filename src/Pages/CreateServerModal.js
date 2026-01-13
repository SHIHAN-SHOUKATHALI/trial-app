import { useState } from "react";
import { X, Upload } from "lucide-react";

export default function CreateServerModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [privacy, setPrivacy] = useState("private");

  const handleIconUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => setIcon(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCreate = () => {
    if (!name.trim()) return alert("Server name required");

    onCreate({
      id: Date.now(),
      name,
      icon,
      privacy,
      channels: [
        { id: Date.now() + 1, name: "#general" },
        { id: Date.now() + 2, name: "#random" },
      ],
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#2b2d31] w-[440px] rounded-lg p-6 text-white relative">

        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white"
        >
          <X />
        </button>

        <h2 className="text-xl font-bold mb-1">Create a server</h2>
        <p className="text-sm text-gray-400 mb-4">
          Your server is where you and your friends hang out.
        </p>

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <label className="w-20 h-20 rounded-full bg-[#1e1f22] flex items-center justify-center cursor-pointer overflow-hidden">
            {icon ? (
              <img src={icon} alt="icon" />
            ) : (
              <Upload className="text-gray-400" />
            )}
            <input type="file" hidden onChange={handleIconUpload} />
          </label>
        </div>

        {/* Name */}
        <label className="text-xs text-gray-400 font-semibold">
          SERVER NAME
        </label>
        <input
          className="w-full bg-[#1e1f22] p-2 rounded mt-1 mb-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My Awesome Server"
        />

        {/* Privacy */}
        <label className="text-xs text-gray-400 font-semibold">
          SERVER TYPE
        </label>
        <select
          className="w-full bg-[#1e1f22] p-2 rounded mt-1 mb-6"
          value={privacy}
          onChange={(e) => setPrivacy(e.target.value)}
        >
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>

        <button
          onClick={handleCreate}
          className="w-full bg-[#5865f2] py-2 rounded hover:bg-[#4752c4]"
        >
          Create Server
        </button>
      </div>
    </div>
  );
}
