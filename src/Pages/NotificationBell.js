import { Bell } from "lucide-react";

export default function NotificationBell({ notifications = [] }) {
  // 🔒 notifications is now ALWAYS an array
  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div className="relative cursor-pointer">
      <Bell size={20} />

      {hasUnread && (
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
      )}
    </div>
  );
}
