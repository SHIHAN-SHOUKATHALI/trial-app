import { Upload, Trash2, Save, CheckCircle, Copy, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import api from "../utils/api";

export default function Profile({
  theme,
  userProfile = {},
  setUserProfile = () => { },
  friends = [],
  clearAllUserData = () => { },
}) {
  const { username = "", uniqueId = "", bio = "", status = "offline", customStatus = "", avatar = "", role = "user" } = userProfile;
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  /* ========================= */
  /* STATUS COLORS */
  /* ========================= */
  const statusColors = {
    online: "bg-green-500",
    idle: "bg-yellow-500",
    dnd: "bg-red-500",
    offline: "bg-gray-500",
    invisible: "bg-gray-400",
  };

  /* ========================= */
  /* AVATAR UPLOAD */
  /* ========================= */
  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => setUserProfile((prev) => ({ ...prev, avatar: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(uniqueId);
    setMessage({ text: "Unique ID copied to clipboard!", type: "success" });
    setTimeout(() => setMessage({ text: "", type: "" }), 2000);
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await api.put("/profile", {
        username,
        bio,
        status,
        customStatus,
        avatar,
      });
      setUserProfile(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      setMessage({ text: "Profile updated successfully!", type: "success" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    } catch (err) {
      console.error("Failed to update profile:", err);
      setMessage({ text: err.response?.data?.error || "Failed to update profile", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className={`${theme.background} h-screen p-8 text-white overflow-y-auto`}
    >
      <div className="flex justify-between items-center mb-6 max-w-md">
        <h1 className="text-2xl font-bold">My Profile</h1>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={saving}
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded font-semibold transition ${saving ? "bg-red-800 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
            }`}
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {saving ? "Saving..." : "Save Changes"}
        </motion.button>
      </div>

      <AnimatePresence>
        {message.text && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-3 rounded-lg mb-4 max-w-md flex items-center gap-2 ${message.type === "success" ? "bg-green-600/20 text-green-400 border border-green-600/50" : "bg-red-600/20 text-red-400 border border-red-600/50"
              }`}
          >
            {message.type === "success" && <CheckCircle size={18} />}
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= PROFILE CARD ================= */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="bg-[#2a2a2a] p-6 rounded-lg w-full max-w-md mb-8 space-y-4 border border-red-600/30"
      >
        <h2 className="text-xl font-semibold">Profile Info</h2>

        {/* AVATAR + STATUS */}
        <div className="flex items-center gap-4">
          <motion.div
            whileHover={{ scale: 1.08 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="relative"
          >
            <div className="w-20 h-20 rounded-full bg-red-600 overflow-hidden flex items-center justify-center text-3xl font-bold">
              {avatar ? <img src={avatar} alt="avatar" className="w-full h-full object-cover" /> : (username || "U")[0]}
            </div>

            {/* STATUS DOT */}
            <motion.span
              key={status}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400 }}
              className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-[#2a2a2a] ${statusColors[status] || "bg-gray-500"}`}
            />

            {/* UPLOAD BUTTON */}
            <label className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-600 text-xs px-2 py-1 rounded cursor-pointer flex items-center gap-1 hover:bg-red-700 transition">
              <Upload size={12} /> Edit
              <input
                hidden
                id="profile-avatar"
                name="profileAvatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
              />
            </label>
          </motion.div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold">{username}</h3>
              {role === "admin" && (
                <span className="bg-red-600 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                  Admin
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm">{customStatus || "No custom status"}</p>
          </div>
        </div>

        {/* USERNAME */}
        <div className="space-y-1">
          <label htmlFor="profile-username" className="text-xs font-semibold text-gray-400 uppercase">Username</label>
          <input
            id="profile-username"
            name="profileUsername"
            className="w-full p-2 rounded bg-[#1a1a1a] text-white outline-none border border-red-600/20 placeholder-gray-500 focus:border-red-600 transition"
            placeholder="Username"
            value={username}
            onChange={(e) => setUserProfile((prev) => ({ ...prev, username: e.target.value }))}
          />
        </div>

        {/* UNIQUE ID */}
        <div className="space-y-1">
          <label htmlFor="profile-unique-id" className="text-xs font-semibold text-gray-400 uppercase">Unique ID (For Friends)</label>
          <div className="relative">
            <input
              id="profile-unique-id"
              name="profileUniqueId"
              readOnly
              className="w-full p-2 rounded bg-[#131313] text-green-500 font-mono text-sm border border-red-600/10"
              value={uniqueId}
            />
            <button
              onClick={handleCopyId}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
              title="Copy ID"
            >
              <Copy size={16} />
            </button>
          </div>
        </div>

        {/* BIO */}
        <div className="space-y-1">
          <label htmlFor="profile-bio" className="text-xs font-semibold text-gray-400 uppercase">Bio</label>
          <textarea
            id="profile-bio"
            name="profileBio"
            className="w-full p-2 rounded bg-[#1a1a1a] text-white outline-none border border-red-600/20 placeholder-gray-500 focus:border-red-600 transition resize-none h-24"
            placeholder="Describe yourself..."
            value={bio}
            onChange={(e) => setUserProfile((prev) => ({ ...prev, bio: e.target.value }))}
          />
        </div>

        {/* ONLINE STATUS */}
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">Online Status</h3>
          <div className="flex flex-wrap gap-2">
            {["online", "idle", "dnd", "offline", "invisible"].map((s) => (
              <motion.button
                key={s}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setUserProfile((prev) => ({ ...prev, status: s }))}
                className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm transition ${status === s ? "bg-[#40444b] text-white" : "text-gray-400 hover:bg-[#36393f] hover:text-white"}`}
              >
                {/* Use a plain span — bg-* classes don't apply to SVG icons */}
                <span className={`w-3 h-3 rounded-full shrink-0 ${statusColors[s] || "bg-gray-500"}`} />
                <span className="capitalize">
                  {s === "invisible" ? "Invisible (Offline)" : s === "dnd" ? "Do Not Disturb" : s}
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* CUSTOM STATUS */}
        <div className="space-y-1">
          <label htmlFor="profile-custom-status" className="text-xs font-semibold text-gray-400 uppercase">Custom Status</label>
          <input
            id="profile-custom-status"
            name="profileCustomStatus"
            placeholder="What's on your mind?"
            className="w-full p-2 rounded bg-[#1a1a1a] text-white outline-none border border-red-600/20 placeholder-gray-500 focus:border-red-600 transition"
            value={customStatus}
            onChange={(e) => setUserProfile((prev) => ({ ...prev, customStatus: e.target.value }))}
          />
        </div>

        {/* ACTIONS */}
        <div className="pt-4 border-t border-[#40444b] space-y-3">
          {/* LOG OUT */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearAllUserData}
            className="w-full flex items-center justify-center gap-2 bg-[#40444b] hover:bg-[#36393f] text-gray-300 hover:text-white py-2 rounded font-semibold transition"
          >
            <LogOut size={16} />
            Log Out
          </motion.button>

          {/* CLEAR ALL DATA */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearAllUserData}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 py-2 rounded font-semibold"
          >
            <Trash2 size={16} />
            Clear All Local Data
          </motion.button>
          <p className="text-xs text-gray-400 mt-2 text-center">
            This removes messages, servers, and backups from this browser
          </p>
        </div>
      </motion.div>

      {/* FRIEND LIST */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
        className="bg-[#2f3136] p-6 rounded-lg w-full max-w-md"
      >
        <h2 className="text-xl font-semibold mb-4">Friends</h2>

        <div className="space-y-2">
          {friends.map((f) => {
            const displayName = f.username || f.name || "User";
            return (
              <motion.div
                key={f._id || f.id || displayName}
                variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-3 p-2 rounded hover:bg-[#40444b]"
              >
                <div className="relative w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-bold">
                  {displayName[0]}
                  <span
                    className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[#2f3136] ${statusColors[f.status] || "bg-gray-500"}`}
                  />
                </div>
                <span>{displayName}</span>
                <span className="ml-auto text-xs text-gray-400 capitalize">{f.status || "offline"}</span>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
