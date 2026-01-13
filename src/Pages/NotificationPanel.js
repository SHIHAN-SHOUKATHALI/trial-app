export default function NotificationPanel() {
  const notifications = [
    "Alex liked your post",
    "You were mentioned in #react",
    "New community post in UI",
  ];

  return (
    <div className="absolute right-0 mt-3 w-72 bg-[#2b2d31] rounded-lg p-3 shadow-lg">
      <h3 className="text-sm font-semibold mb-2">Notifications</h3>

      {notifications.map((note, i) => (
        <div
          key={i}
          className="text-sm text-gray-300 p-2 hover:bg-[#383a40] rounded"
        >
          {note}
        </div>
      ))}
    </div>
  );
}
