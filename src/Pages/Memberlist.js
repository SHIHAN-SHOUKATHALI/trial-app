import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flag } from "lucide-react";
import ReportModal from "./ReportModal";

const statusColors = {
  online: "bg-green-500",
  idle: "bg-yellow-400",
  dnd: "bg-red-500",
  offline: "bg-gray-500",
  invisible: "bg-gray-400",
};

/* ── Animation variants ──────────────────────────────────────────────────────── */
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055 } },
};

const rowVariants = {
  hidden: { opacity: 0, x: 14 },
  visible: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

/* ── Pulsing online dot ──────────────────────────────────────────────────────── */
function StatusDot({ status }) {
  const isOnline = status === "online" || status === "idle";
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      {isOnline && (
        <motion.span
          style={{
            position: "absolute",
            borderRadius: "50%",
            width: 10, height: 10,
            background: status === "online" ? "rgba(34,197,94,0.45)" : "rgba(250,204,21,0.45)",
          }}
          animate={{ scale: [1, 1.8, 1], opacity: [0.7, 0, 0.7] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <span
        className={`relative w-2.5 h-2.5 rounded-full border-2 border-[#1a1a1a] ${statusColors[status] || "bg-gray-500"}`}
      />
    </span>
  );
}

export default function MemberList({ members = [], friends = [], userProfile, theme, setActiveDM, setActiveChannel }) {
  const [reportTarget, setReportTarget] = useState(null);

  const onlineMembers = members.filter((m) => m.status !== "offline");
  const offlineMembers = members.filter((m) => m.status === "offline");
  const myId = userProfile?.id || userProfile?._id;

  return (
    <div className={`w-60 ${theme?.channelList || "bg-[#1a1a1a]"} p-3 flex-shrink-0 hidden md:block overflow-y-auto`}>

      {/* CURRENT USER */}
      {userProfile && (
        <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="mb-4">
          <p className="text-gray-400 text-xs font-semibold mb-2 uppercase">You</p>
          <UserRow user={userProfile} />
        </motion.div>
      )}

      {/* SERVER MEMBERS */}
      {members.length > 0 && (
        <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="mb-6">
          {onlineMembers.length > 0 && (
            <div className="mb-4">
              <h2 className="text-gray-400 text-xs font-semibold mb-2 uppercase">
                Online — {onlineMembers.length}
              </h2>
              <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-0.5">
                {onlineMembers.map((member) => (
                  <motion.div key={member._id || member.id} variants={rowVariants}>
                    <UserRow user={member} myId={myId} onReport={(u) => setReportTarget(u)} />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          )}

          {offlineMembers.length > 0 && (
            <div>
              <h2 className="text-gray-400 text-xs font-semibold mb-2 uppercase">
                Offline — {offlineMembers.length}
              </h2>
              <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-0.5">
                {offlineMembers.map((member) => (
                  <motion.div key={member._id || member.id} variants={rowVariants} style={{ opacity: 0.5 }}>
                    <UserRow user={member} myId={myId} onReport={(u) => setReportTarget(u)} />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          )}
        </motion.div>
      )}

      {/* DIRECT MESSAGES (FRIENDS) */}
      <div className="mt-8 border-t border-gray-800 pt-4">
        <p className="text-gray-400 text-xs font-semibold mb-2 uppercase">Direct Messages</p>
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-1">
          <AnimatePresence>
            {friends.map((friend) => (
              <motion.div
                key={friend._id || friend.id}
                variants={rowVariants}
                layout
                className="group flex items-center gap-2.5 p-1.5 rounded cursor-pointer hover:bg-red-900/20 relative"
              >
                <div
                  className="flex items-center gap-2.5 flex-1 min-w-0"
                  onClick={() => {
                    setActiveDM(friend);
                    setActiveChannel?.(null);
                  }}
                >
                  <Avatar user={friend} size="w-7 h-7" />
                  <span className="text-gray-400 text-xs font-medium truncate">
                    {friend.username || friend.name}
                  </span>
                </div>
                {/* Report button on DM row */}
                {(friend._id || friend.id) !== myId && (
                  <motion.button
                    initial={{ opacity: 0 }} whileHover={{ opacity: 1 }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-gray-500 hover:text-red-400 hover:bg-red-900/20 transition flex-shrink-0"
                    title="Report user"
                    onClick={(e) => { e.stopPropagation(); setReportTarget(friend); }}
                  >
                    <Flag size={12} />
                  </motion.button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Report Modal */}
      {reportTarget && (
        <ReportModal
          targetUser={reportTarget}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}

/* ── User Row ────────────────────────────────────────────────────────────────── */
function UserRow({ user, myId, onReport }) {
  return (
    <motion.div
      whileHover={{ x: 3, backgroundColor: "rgba(127,29,29,0.12)" }}
      transition={{ duration: 0.15 }}
      className="group flex items-center gap-3 p-2 rounded relative"
    >
      <Avatar user={user} />
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium truncate ${user.role === "admin" ? "text-red-400" : "text-white"}`}>
          {user.username}
        </p>
        {user.customStatus && (
          <p className="text-gray-500 text-[10px] truncate max-w-[130px]">{user.customStatus}</p>
        )}
      </div>
      <StatusDot status={user.status} />

      {/* Report button — shows on hover, hidden for self */}
      {(user._id || user.id) !== myId && onReport && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          className="absolute right-2 opacity-0 group-hover:opacity-100 p-1 rounded text-gray-500 hover:text-red-400 hover:bg-red-900/20 transition"
          title="Report this user"
          onClick={(e) => { e.stopPropagation(); onReport(user); }}
        >
          <Flag size={13} />
        </motion.button>
      )}
    </motion.div>
  );
}

/* ── Avatar ──────────────────────────────────────────────────────────────────── */
function Avatar({ user, size = "w-9 h-9" }) {
  const isOnline = user.status === "online";
  return (
    <div className="relative shrink-0">
      <motion.div
        className={`${size} rounded-full ${user.role === "admin" ? "bg-red-700" : "bg-gray-600"} overflow-hidden flex items-center justify-center text-white text-xs font-bold ring-1 ring-white/8`}
        animate={isOnline
          ? { boxShadow: ["0 0 0px rgba(34,197,94,0)", "0 0 8px rgba(34,197,94,0.35)", "0 0 0px rgba(34,197,94,0)"] }
          : {}
        }
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        {user.avatar
          ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
          : user.username?.[0]?.toUpperCase() || "U"
        }
      </motion.div>
      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#1a1a1a] ${statusColors[user.status] || "bg-gray-500"}`} />
    </div>
  );
}
