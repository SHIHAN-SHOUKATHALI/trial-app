// AdminDashboard.js
import React from "react";

export default function AdminDashboard({ reports, setReports, bannedUsers, setBannedUsers }) {
  const handleBan = (username) => {
    if (!bannedUsers.includes(username)) {
      setBannedUsers([...bannedUsers, username]);
    }
    alert(`${username} has been banned.`);
  };

  const handleResolve = (reportId) => {
    setReports(reports.map(r => r.id === reportId ? { ...r, status: "Reviewed" } : r));
  };

  return (
    <div className="p-4 bg-[#2f3136] h-full text-white">
      <h2 className="text-lg font-semibold mb-4">Admin Dashboard - Reports</h2>
      {reports.length === 0 && <p>No reports yet.</p>}
      <div className="space-y-2">
        {reports.map((r) => (
          <div key={r.id} className="p-2 bg-[#40444b] rounded flex justify-between items-center">
            <div>
              <p><b>Reported User:</b> {r.reportedUser}</p>
              <p><b>Reporter:</b> {r.reporter}</p>
              <p><b>Reason:</b> {r.reason}</p>
              <p><b>Status:</b> {r.status}</p>
              <p className="text-xs text-gray-300">{r.time}</p>
            </div>
            <div className="flex flex-col gap-1">
              <button
                className="bg-red-600 px-2 py-1 rounded text-white"
                onClick={() => handleBan(r.reportedUser)}
              >
                Ban
              </button>
              {r.status === "Pending" && (
                <button
                  className="bg-green-600 px-2 py-1 rounded text-white"
                  onClick={() => handleResolve(r.id)}
                >
                  Mark Reviewed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
