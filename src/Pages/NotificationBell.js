import { Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function NotificationBell({ notifications = [], onClick }) {
  const hasUnread = notifications.some((n) => !n.read);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <motion.button
      onClick={onClick}
      className="relative w-12 h-12 bg-[#2a2a2a] rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-600/20 transition"
      /* Bell shake when there are unread notifications */
      animate={hasUnread
        ? { rotate: [0, -18, 18, -14, 14, -8, 8, 0] }
        : { rotate: 0 }
      }
      transition={hasUnread
        ? { duration: 0.7, ease: "easeInOut", repeat: Infinity, repeatDelay: 3.5 }
        : {}
      }
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      title="Notifications"
    >
      <Bell size={20} />

      {/* Unread badge — spring pop */}
      <AnimatePresence>
        {hasUnread && (
          <motion.span
            key="badge"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-xs text-white font-bold"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
