import React from "react";
import { motion } from "framer-motion";

/* ========================= */
/* STATUS → COLOR MAPPING */
/* ========================= */
const statusColors = {
  online: "bg-green-500",
  idle: "bg-yellow-400",
  offline: "bg-red-500",
  invisible: "bg-gray-500",
};

/* ========================= */
/* ANIMATION VARIANTS */
/* ========================= */
const listVariant = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariant = {
  hidden: { opacity: 0, x: 10 },
  visible: { opacity: 1, x: 0 },
};

export default function MemberList({
  friends = [],
  userProfile,
  theme,
  activeDM,          // ✅ NEW
  setActiveDM,
  setActiveChannel,
}) {
  return (
    <div
      className={`w-60 ${
        theme?.channelList || "bg-[#2f3136]"
      } p-3 flex-shrink-0 hidden md:block`}
    >
      {/* TITLE */}
      <h2 className="text-gray-400 text-xs font-semibold mb-3">
        MEMBERS — {friends.length + (userProfile ? 1 : 0)}
      </h2>

      {/* ========================= */}
      {/* CURRENT USER */}
      {/* ========================= */}
      {userProfile && (
        <div className="mb-4">
          <p className="text-gray-400 text-xs mb-2">YOU</p>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-3 p-2 rounded hover:bg-[#3a3c43]"
          >
            {/* Avatar */}
            <div className="relative">
              <motion.div
                animate={
                  userProfile.status === "online"
                    ? { boxShadow: "0 0 10px rgba(34,197,94,0.6)" }
                    : {}
                }
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-9 h-9 rounded-full bg-[#5865f2] overflow-hidden flex items-center justify-center text-white font-bold"
              >
                {userProfile.avatar ? (
                  <img
                    src={userProfile.avatar}
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  userProfile.username?.[0] || "U"
                )}
              </motion.div>

              {/* Status Dot */}
              <span
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full 
                border-2 border-[#2f3136] 
                ${statusColors[userProfile.status]}`}
              />
            </div>

            {/* Name + Status */}
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">
                {userProfile.username}
              </p>
              {userProfile.customStatus && (
                <p className="text-gray-400 text-xs truncate max-w-[140px]">
                  {userProfile.customStatus}
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* ========================= */}
      {/* FRIENDS / DMs */}
      {/* ========================= */}
      <p className="text-gray-400 text-xs mb-2">DIRECT MESSAGES</p>

      <motion.div
        variants={listVariant}
        initial="hidden"
        animate="visible"
        className="space-y-1"
      >
        {friends.map((friend) => {
          const isActive = activeDM?.id === friend.id;

          return (
            <motion.div
              key={friend.id}
              variants={itemVariant}
              whileHover={{ scale: 1.03 }}
              className={`flex items-center gap-3 p-2 rounded cursor-pointer
                ${
                  isActive
                    ? "bg-[#40444b]"
                    : "hover:bg-[#3a3c43]"
                }`}
              onClick={() => {
                setActiveDM(friend);       // ✅ enter DM
                setActiveChannel(null);    // ✅ leave channel
              }}
            >
              {/* Avatar */}
              <div className="relative">
                <motion.div
                  animate={
                    friend.status === "online"
                      ? { boxShadow: "0 0 10px rgba(34,197,94,0.6)" }
                      : {}
                  }
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-9 h-9 rounded-full bg-[#3ba55d] overflow-hidden flex items-center justify-center text-white font-bold"
                >
                  {friend.avatar ? (
                    <img
                      src={friend.avatar}
                      alt={friend.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    friend.name?.[0] || "F"
                  )}
                </motion.div>

                {/* Status Dot */}
                <span
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full 
                  border-2 border-[#2f3136] 
                  ${statusColors[friend.status]}`}
                />
              </div>

              {/* Name */}
              <span className="text-gray-300 text-sm font-medium truncate">
                {friend.name}
              </span>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
