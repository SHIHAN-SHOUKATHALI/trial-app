import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Check, X, Clock, Eye, RefreshCw } from "lucide-react";
import api from "../utils/api";

const STATUS_CONFIG = {
  pending: { label: "Pending", cls: "bg-yellow-500/20 text-yellow-300 border-yellow-600/30" },
  reviewed: { label: "Reviewed", cls: "bg-green-500/20  text-green-300  border-green-600/30" },
  dismissed: { label: "Dismissed", cls: "bg-gray-500/20   text-gray-300   border-gray-600/30" },
};

const REASON_LABELS = {
  spam: { label: "Spam", icon: "📢" },
  harassment: { label: "Harassment", icon: "😠" },
  hate_speech: { label: "Hate Speech", icon: "🚫" },
  inappropriate_content: { label: "Inappropriate Content", icon: "🔞" },
  impersonation: { label: "Impersonation", icon: "🎭" },
  other: { label: "Other", icon: "❓" },
};

export default function AdminDashboard({ userProfile }) {
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get("/reports");
      setReports(res.data);
    } catch (e) {
      console.error("Failed to fetch reports:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleResolve = async (id) => {
    try {
      const res = await api.put(`/reports/${id}/resolve`);
      setReports(prev => prev.map(r => r._id === id ? res.data : r));
    } catch (e) { console.error(e); }
  };

  const handleDismiss = async (id) => {
    try {
      const res = await api.put(`/reports/${id}/dismiss`);
      setReports(prev => prev.map(r => r._id === id ? res.data : r));
    } catch (e) { console.error(e); }
  };

  const filtered = filter === "all" ? reports : reports.filter(r => r.status === filter);
  const pendingCount = reports.filter(r => r.status === "pending").length;

  if (userProfile?.role !== "admin") {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#1a1a1a]">
        <div className="text-center text-gray-400">
          <ShieldAlert size={48} className="mx-auto mb-4 text-red-600 opacity-50" />
          <p className="text-lg font-semibold">Admin Access Required</p>
          <p className="text-sm mt-1">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#1a1a1a] overflow-y-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 flex items-center justify-center">
            <ShieldAlert size={22} className="text-red-500" />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl">Moderation Dashboard</h1>
            <p className="text-gray-400 text-sm">
              {pendingCount > 0
                ? <span className="text-yellow-400">{pendingCount} pending report{pendingCount !== 1 ? "s" : ""}</span>
                : <span>All caught up ✓</span>
              }
            </p>
          </div>
        </div>
        <motion.button
          onClick={fetchReports}
          whileHover={{ rotate: 180 }}
          transition={{ duration: 0.4 }}
          className="p-2 rounded-lg bg-[#2a2a2a] text-gray-400 hover:text-white border border-white/5 transition"
          title="Refresh"
        >
          <RefreshCw size={16} />
        </motion.button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {["all", "pending", "reviewed", "dismissed"].map(f => (
          <motion.button
            key={f}
            onClick={() => setFilter(f)}
            whileTap={{ scale: 0.95 }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition capitalize border
              ${filter === f
                ? "bg-red-600 border-red-500 text-white"
                : "bg-[#2a2a2a] border-white/5 text-gray-400 hover:text-white"
              }`}
          >
            {f} {f === "all" && <span className="ml-1 text-xs opacity-60">({reports.length})</span>}
            {f === "pending" && pendingCount > 0 && (
              <span className="ml-1.5 bg-yellow-500 text-black text-[10px] px-1.5 py-0.5 rounded-full font-bold">{pendingCount}</span>
            )}
          </motion.button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
          <Check size={36} className="mb-3 text-green-500/40" />
          <p className="font-medium">No reports in this category</p>
        </div>
      ) : (
        <motion.div
          className="space-y-3"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
        >
          <AnimatePresence>
            {filtered.map(r => {
              const isExpanded = expanded === r._id;
              const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
              const reason = REASON_LABELS[r.reason] || { label: r.reason, icon: "❓" };

              return (
                <motion.div
                  key={r._id}
                  variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                  layout
                  className="bg-[#222] border border-white/5 rounded-xl overflow-hidden hover:border-red-600/20 transition"
                >
                  {/* Row */}
                  <div
                    className="flex items-center gap-4 px-4 py-3.5 cursor-pointer"
                    onClick={() => setExpanded(isExpanded ? null : r._id)}
                  >
                    {/* Reported user avatar */}
                    <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 overflow-hidden ring-1 ring-white/5">
                      {r.reportedUser?.avatar
                        ? <img src={r.reportedUser.avatar} alt="" className="w-full h-full object-cover" />
                        : r.reportedUser?.username?.[0]?.toUpperCase()
                      }
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-white font-semibold text-sm">@{r.reportedUser?.username}</span>
                        <span className="text-gray-500 text-xs">reported by</span>
                        <span className="text-gray-300 text-xs">@{r.reporter?.username}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">{reason.icon} {reason.label}</span>
                        <span className="text-gray-600">·</span>
                        <span className="text-xs text-gray-500">
                          {new Date(r.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>

                    {/* Status badge */}
                    <span className={`text-[11px] px-2.5 py-1 rounded-full border font-semibold flex-shrink-0 ${cfg.cls}`}>
                      {cfg.label}
                    </span>

                    {/* Expand icon */}
                    <Eye size={15} className={`text-gray-500 flex-shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                  </div>

                  {/* Expanded detail */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pt-0 border-t border-white/5 space-y-3">
                          {/* Description */}
                          {r.description && (
                            <div>
                              <p className="text-[10px] text-gray-500 uppercase font-semibold tracking-wide mb-1">Description</p>
                              <p className="text-gray-300 text-sm bg-[#1a1a1a] rounded-lg p-3">{r.description}</p>
                            </div>
                          )}

                          {/* Message snapshot */}
                          {r.messageContent && (
                            <div>
                              <p className="text-[10px] text-yellow-500 uppercase font-semibold tracking-wide mb-1">Offending Message</p>
                              <p className="text-gray-300 text-sm bg-yellow-900/10 border border-yellow-600/20 rounded-lg p-3 italic">"{r.messageContent}"</p>
                            </div>
                          )}

                          {r.resolvedBy && (
                            <p className="text-xs text-gray-500">
                              Resolved by <span className="text-gray-300">@{r.resolvedBy?.username}</span>
                            </p>
                          )}

                          {/* Actions — only for pending */}
                          {r.status === "pending" && (
                            <div className="flex gap-2 pt-1">
                              <motion.button
                                onClick={() => handleResolve(r._id)}
                                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600/20 text-green-300 border border-green-600/30 text-sm font-medium hover:bg-green-600/30 transition"
                              >
                                <Check size={14} /> Mark Reviewed
                              </motion.button>
                              <motion.button
                                onClick={() => handleDismiss(r._id)}
                                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-600/20 text-gray-300 border border-gray-600/30 text-sm font-medium hover:bg-gray-600/30 transition"
                              >
                                <X size={14} /> Dismiss
                              </motion.button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
