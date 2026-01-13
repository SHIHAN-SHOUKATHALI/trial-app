import { Circle, Upload, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Profile({
  theme,
  userProfile = {},
  setUserProfile = () => {},
  friends = [],
  clearAllUserData = () => {},
}) {
  const { username = "", bio = "", status = "offline", customStatus = "", avatar = "" } = userProfile;

  /* ========================= */
  /* STATUS COLORS */
  /* ========================= */
  const statusColors = {
    online: "bg-green-500",
    offline: "bg-red-500",
    idle: "bg-yellow-500",
    invisible: "bg-gray-500",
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className={`${theme.background} h-screen p-8 text-white overflow-y-auto`}
    >
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      {/* ================= PROFILE CARD ================= */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="bg-[#2f3136] p-6 rounded-lg w-full max-w-md mb-8 space-y-4"
      >
        <h2 className="text-xl font-semibold">Profile Info</h2>

        {/* AVATAR + STATUS */}
        <div className="flex items-center gap-4">
          <motion.div
            whileHover={{ scale: 1.08 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="relative"
          >
            <div className="w-20 h-20 rounded-full bg-indigo-500 overflow-hidden flex items-center justify-center text-3xl font-bold">
              {avatar ? <img src={avatar} alt="avatar" className="w-full h-full object-cover" /> : username[0]}
            </div>

            {/* STATUS DOT */}
            <motion.span
              key={status}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400 }}
              className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-[#2f3136] ${statusColors[status] || "bg-gray-500"}`}
            />

            {/* UPLOAD BUTTON */}
            <label className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#5865f2] text-xs px-2 py-1 rounded cursor-pointer flex items-center gap-1 hover:bg-[#4752c4] transition">
              <Upload size={12} /> Edit
              <input hidden type="file" accept="image/*" onChange={handleAvatarUpload} />
            </label>
          </motion.div>

          <div>
            <h3 className="text-lg font-semibold">{username}</h3>
            <p className="text-gray-400 text-sm">{customStatus || "No custom status"}</p>
          </div>
        </div>

        {/* USERNAME */}
        <input
          className="w-full p-2 rounded bg-[#40444b] outline-none focus:ring-2 focus:ring-[#5865f2] transition"
          value={username}
          onChange={(e) => setUserProfile((prev) => ({ ...prev, username: e.target.value }))}
        />

        {/* BIO */}
        <textarea
          className="w-full p-2 rounded bg-[#40444b] outline-none focus:ring-2 focus:ring-[#5865f2] transition"
          value={bio}
          onChange={(e) => setUserProfile((prev) => ({ ...prev, bio: e.target.value }))}
        />

        {/* ONLINE STATUS */}
        <div>
          <h3 className="font-semibold mb-1">Online Status</h3>
          <div className="flex flex-wrap gap-2">
            {["online", "offline", "idle", "invisible"].map((s) => (
              <motion.button
                key={s}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setUserProfile((prev) => ({ ...prev, status: s }))}
                className={`flex items-center gap-2 px-3 py-1 rounded ${status === s ? "bg-[#40444b]" : "hover:bg-[#36393f]"}`}
              >
                <Circle className={`w-4 h-4 ${statusColors[s]}`} />
                <span className="capitalize">{s}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* CUSTOM STATUS */}
        <input
          placeholder="Set a custom status"
          className="w-full p-2 rounded bg-[#40444b] outline-none focus:ring-2 focus:ring-[#5865f2]"
          value={customStatus}
          onChange={(e) => setUserProfile((prev) => ({ ...prev, customStatus: e.target.value }))}
        />

        {/* CLEAR ALL DATA */}
        <div className="pt-4 border-t border-[#40444b]">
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
          {friends.map((f) => (
            <motion.div
              key={f.id}
              variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
              whileHover={{ scale: 1.02 }}
              className="flex items-center gap-3 p-2 rounded hover:bg-[#40444b]"
            >
              <div className="relative w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold">
                {f.name[0]}
                <span
                  className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[#2f3136] ${statusColors[f.status] || "bg-gray-500"}`}
                />
              </div>
              <span>{f.name}</span>
              <span className="ml-auto text-xs text-gray-400 capitalize">{f.status}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
