import { useState } from "react";
import { X, Upload } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.88, y: 24 },
  visible: {
    opacity: 1, scale: 1, y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
  exit: { opacity: 0, scale: 0.88, y: 24, transition: { duration: 0.18 } },
};

export default function CreateServerModal({ onClose, onCreate, show = true }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [category, setCategory] = useState("gaming");
  const [iconHover, setIconHover] = useState(false);

  const handleIconUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setIcon(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCreate = () => {
    if (!name.trim()) return alert("Server name required");
    onCreate({ id: Date.now(), name, icon, category, channels: [] });
    onClose();
  };

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          {/* Backdrop */}
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative bg-[#2b2d31] w-[440px] rounded-xl p-6 text-white shadow-2xl"
            style={{ boxShadow: "0 0 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(220,38,38,0.15)" }}
          >
            {/* Close */}
            <motion.button
              onClick={onClose}
              whileHover={{ rotate: 90, scale: 1.1 }}
              whileTap={{ scale: 0.85 }}
              className="absolute right-4 top-4 text-gray-400 hover:text-white transition"
            >
              <X />
            </motion.button>

            <h2 className="text-xl font-bold mb-1">Create a server</h2>
            <p className="text-sm text-gray-400 mb-5">
              Your server is where you and your friends hang out.
            </p>

            {/* Icon upload */}
            <div className="flex justify-center mb-5">
              <motion.label
                onHoverStart={() => setIconHover(true)}
                onHoverEnd={() => setIconHover(false)}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                className="w-20 h-20 rounded-full bg-[#2a2a2a] flex items-center justify-center cursor-pointer overflow-hidden border-2 border-dashed border-red-600/40"
                style={{ position: "relative" }}
              >
                {icon
                  ? <img src={icon} alt="icon" className="w-full h-full object-cover" />
                  : (
                    <div className="flex flex-col items-center gap-1">
                      <motion.div animate={iconHover ? { y: -3 } : { y: 0 }} transition={{ duration: 0.2 }}>
                        <Upload className="text-gray-400" size={22} />
                      </motion.div>
                      <span className="text-[9px] text-gray-500 uppercase font-bold">Upload</span>
                    </div>
                  )
                }
                <input id="create-server-icon" name="createServerIcon" type="file" hidden onChange={handleIconUpload} />
              </motion.label>
            </div>

            {/* Name */}
            <label htmlFor="create-server-name" className="text-xs text-gray-400 font-bold uppercase tracking-wider">Server Name</label>
            <motion.input
              id="create-server-name"
              name="createServerName"
              whileFocus={{ borderColor: "rgba(220,38,38,0.6)", boxShadow: "0 0 0 2px rgba(220,38,38,0.1)" }}
              transition={{ duration: 0.2 }}
              className="w-full bg-[#1e1f22] p-2.5 rounded-lg mt-1 mb-4 text-white border border-transparent outline-none placeholder-gray-500 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Awesome Server"
            />

            {/* Category */}
            <label htmlFor="create-server-category" className="text-xs text-gray-400 font-bold uppercase tracking-wider">Server Category</label>
            <select
              id="create-server-category"
              name="createServerCategory"
              className="w-full bg-[#1e1f22] p-2.5 rounded-lg mt-1 mb-6 text-white border border-transparent outline-none text-sm cursor-pointer hover:bg-[#25262a] transition-colors"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="gaming">🎮 Gaming</option>
              <option value="study">📚 Study Group</option>
              <option value="friends">🤝 Friends & Community</option>
              <option value="tech">💻 Technology</option>
              <option value="other">✨ Other</option>
            </select>

            {/* Create button */}
            <motion.button
              onClick={handleCreate}
              whileHover={{ scale: 1.02, boxShadow: "0 0 24px rgba(220,38,38,0.4)" }}
              whileTap={{ scale: 0.96 }}
              className="w-full bg-red-600 py-2.5 rounded-lg text-white font-bold transition"
            >
              Create Server
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
