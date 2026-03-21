import React from "react";
import { Check, X, Trash2, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const panelVariants = {
  hidden: { opacity: 0, x: -20, scale: 0.96 },
  visible: {
    opacity: 1, x: 0, scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 22 },
  },
  exit: { opacity: 0, x: -20, scale: 0.96, transition: { duration: 0.18 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0 },
};

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055 } },
};

export default function NotificationPanel({
  notifications = [], markAsRead, deleteNotification, clearAllNotifications, onClose,
  onAcceptFriendRequest, onDeclineFriendRequest,
}) {
  const handleClick = (notifId) => markAsRead?.(notifId);

  return (
    <AnimatePresence>
      <motion.div
        variants={panelVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="absolute left-24 bottom-32 w-80 bg-[#1a1a1a] rounded-xl shadow-2xl z-[60] border border-red-600/25 overflow-hidden flex flex-col"
        style={{ boxShadow: "0 0 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(220,38,38,0.12)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-red-600/20 bg-[#1e1f22]">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            Notifications
            {notifications.length > 0 && (
              <span className="bg-red-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                {notifications.length}
              </span>
            )}
          </h3>
          <div className="flex items-center gap-3">
            {notifications.length > 0 && (
              <button
                onClick={clearAllNotifications}
                className="text-xs text-gray-400 hover:text-red-500 font-semibold transition"
              >
                Clear All
              </button>
            )}
            <motion.button
              whileHover={{ rotate: 90, scale: 1.1 }}
              whileTap={{ scale: 0.85 }}
              onClick={onClose}
              className="text-gray-400 hover:text-white transition"
            >
              <X size={18} />
            </motion.button>
          </div>
        </div>

        {/* List */}
        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="p-8 text-center text-gray-500 text-sm italic"
            >
              No notifications yet
            </motion.div>
          ) : (
            <motion.div variants={listVariants} initial="hidden" animate="visible">
              {notifications.map((notification) => {
                const notifId = notification._id || notification.id;
                return (
                  <motion.div
                    key={notifId}
                    variants={itemVariants}
                    layout
                    onClick={() => !notification.read && handleClick(notifId)}
                    whileHover={!notification.read ? { x: 3, backgroundColor: "rgba(127,29,29,0.25)" } : {}}
                    className={`p-4 border-b border-red-600/10 last:border-b-0 cursor-pointer transition-colors
                      ${!notification.read ? "bg-red-900/10" : "bg-[#1a1a1a] opacity-60"}`}
                  >
                    <div className="flex gap-3">
                      {/* Avatar */}
                      <motion.div
                        className="flex-shrink-0"
                        animate={!notification.read ? { boxShadow: ["0 0 0 0 rgba(220,38,38,0)", "0 0 0 6px rgba(220,38,38,0.12)", "0 0 0 0 rgba(220,38,38,0)"] } : {}}
                        transition={{ duration: 2.2, repeat: Infinity }}
                        style={{ borderRadius: "50%" }}
                      >
                        {notification.sender?.avatar
                          ? <img src={notification.sender.avatar} alt="sender" className="w-10 h-10 rounded-full object-cover border border-red-600/30" />
                          : (
                            <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                              {(notification.sender?.username || "?")[0]}
                            </div>
                          )
                        }
                      </motion.div>

                      <div className="flex-1 space-y-2 relative pr-6">
                        <p className={`text-sm leading-snug ${!notification.read ? "text-gray-100 font-medium" : "text-gray-400"}`}>
                          {notification.message}
                        </p>

                        <button
                          onClick={(e) => { e.stopPropagation(); deleteNotification(notifId); }}
                          className="absolute -top-1 -right-2 text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                          title="Delete notification"
                        >
                          <Trash2 size={14} />
                        </button>

                        {/* Actions for friend requests and other notifications */}
                        <AnimatePresence>
                          {notification.type === "friend_request" && !notification.read && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="flex gap-2 overflow-hidden items-center pt-1"
                            >
                              <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.92 }}
                                onClick={(e) => { e.stopPropagation(); onAcceptFriendRequest(notifId); }}
                                className="flex-1 flex items-center justify-center gap-1 bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-1.5 rounded transition"
                              >
                                <Check size={14} /> Accept
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.92 }}
                                onClick={(e) => { e.stopPropagation(); onDeclineFriendRequest(notifId); }}
                                className="flex-1 flex items-center justify-center gap-1 bg-gray-700 hover:bg-gray-600 text-white text-xs font-bold py-1.5 rounded transition"
                              >
                                <X size={14} /> Decline
                              </motion.button>
                            </motion.div>
                          )}

                          {notification.read && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-xs text-green-500 flex items-center gap-1 pt-1"
                            >
                              <CheckCircle2 size={12} /> Read
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
