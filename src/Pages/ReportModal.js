import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X, Flag, ChevronDown, Check } from "lucide-react";
import api from "../utils/api";

const REASONS = [
    { value: "spam", label: "Spam", icon: "📢" },
    { value: "harassment", label: "Harassment", icon: "😠" },
    { value: "hate_speech", label: "Hate Speech", icon: "🚫" },
    { value: "inappropriate_content", label: "Inappropriate Content", icon: "🔞" },
    { value: "impersonation", label: "Impersonation", icon: "🎭" },
    { value: "other", label: "Other", icon: "❓" },
];

export default function ReportModal({ targetUser, messageContent = "", onClose }) {
    const [reason, setReason] = useState("");
    const [description, setDescription] = useState("");
    const [reasonOpen, setReasonOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const selectedReason = REASONS.find(r => r.value === reason);

    const handleSubmit = async () => {
        if (!reason) { setError("Please select a reason."); return; }
        setSubmitting(true);
        setError("");
        try {
            await api.post("/reports", {
                reportedUserId: targetUser._id || targetUser.id,
                reason,
                description,
                messageContent,
            });
            setSuccess(true);
        } catch (e) {
            setError(e.response?.data?.error || "Failed to submit report.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={(e) => e.target === e.currentTarget && onClose()}
            >
                <motion.div
                    className="relative w-full max-w-md bg-[#1a1a1a] rounded-2xl shadow-2xl border border-red-600/20 overflow-hidden"
                    initial={{ scale: 0.88, opacity: 0, y: 24 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.88, opacity: 0, y: 24 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                >
                    {/* Header */}
                    <div className="px-6 pt-6 pb-4 border-b border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-red-600/20 flex items-center justify-center">
                                <Flag size={18} className="text-red-500" />
                            </div>
                            <div>
                                <h2 className="text-white font-bold text-lg leading-tight">Report User</h2>
                                <p className="text-gray-400 text-xs">
                                    Reporting <span className="text-red-400 font-semibold">@{targetUser?.username}</span>
                                </p>
                            </div>
                        </div>
                        <motion.button
                            onClick={onClose}
                            whileHover={{ rotate: 90, scale: 1.15 }}
                            whileTap={{ scale: 0.85 }}
                            className="text-gray-500 hover:text-white transition"
                        >
                            <X size={20} />
                        </motion.button>
                    </div>

                    {/* Body */}
                    <div className="px-6 py-5 space-y-4">
                        {success ? (
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="flex flex-col items-center gap-3 py-6"
                            >
                                <motion.div
                                    className="w-16 h-16 rounded-full bg-green-600/20 flex items-center justify-center"
                                    animate={{ scale: [1, 1.15, 1] }}
                                    transition={{ repeat: 1, duration: 0.5 }}
                                >
                                    <Check size={32} className="text-green-400" />
                                </motion.div>
                                <p className="text-white font-semibold text-center">Report Submitted</p>
                                <p className="text-gray-400 text-sm text-center">
                                    Thank you. Our team will review this report shortly.
                                </p>
                                <motion.button
                                    onClick={onClose}
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.96 }}
                                    className="mt-2 px-6 py-2 bg-red-600 text-white rounded-lg font-semibold text-sm"
                                >
                                    Close
                                </motion.button>
                            </motion.div>
                        ) : (
                            <>
                                {/* Reason dropdown */}
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1.5">
                                        Reason <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <button
                                            onClick={() => setReasonOpen(o => !o)}
                                            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-sm transition
                        ${reason ? "border-red-600/40 bg-[#2a2a2a] text-white" : "border-white/10 bg-[#2a2a2a] text-gray-400"}`}
                                        >
                                            {selectedReason
                                                ? <span>{selectedReason.icon} {selectedReason.label}</span>
                                                : <span>Select a reason…</span>
                                            }
                                            <ChevronDown size={14} className={`transition-transform ${reasonOpen ? "rotate-180" : ""}`} />
                                        </button>

                                        <AnimatePresence>
                                            {reasonOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                                                    transition={{ duration: 0.15 }}
                                                    className="absolute top-full mt-1 w-full bg-[#2a2a2a] border border-white/10 rounded-lg shadow-2xl z-10 overflow-hidden"
                                                >
                                                    {REASONS.map(r => (
                                                        <button
                                                            key={r.value}
                                                            onClick={() => { setReason(r.value); setReasonOpen(false); setError(""); }}
                                                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-left transition
                                ${reason === r.value ? "bg-red-600/20 text-red-300" : "text-gray-300 hover:bg-white/5"}`}
                                                        >
                                                            <span>{r.icon}</span>
                                                            <span>{r.label}</span>
                                                            {reason === r.value && <Check size={12} className="ml-auto text-red-400" />}
                                                        </button>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1.5">
                                        Additional Details <span className="text-gray-600">(optional)</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        placeholder="Describe what happened…"
                                        className="w-full bg-[#2a2a2a] border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 outline-none focus:border-red-600/50 resize-none transition"
                                    />
                                </div>

                                {/* Offending message preview */}
                                {messageContent && (
                                    <div className="bg-[#2a2a2a] border border-yellow-600/20 rounded-lg p-3">
                                        <p className="text-[10px] text-yellow-500 font-semibold uppercase tracking-wide mb-1">Reported Message</p>
                                        <p className="text-gray-300 text-xs italic line-clamp-3">"{messageContent}"</p>
                                    </div>
                                )}

                                {/* Error */}
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center gap-2 text-red-400 text-xs bg-red-900/20 border border-red-600/20 rounded-lg px-3 py-2"
                                    >
                                        <AlertTriangle size={14} /> {error}
                                    </motion.div>
                                )}

                                {/* Notice */}
                                <p className="text-gray-500 text-[11px]">
                                    False reports waste moderation resources and may result in restrictions on your account.
                                </p>

                                {/* Actions */}
                                <div className="flex gap-3 pt-1">
                                    <button
                                        onClick={onClose}
                                        className="flex-1 py-2.5 rounded-lg text-sm text-gray-400 border border-white/10 hover:bg-white/5 transition"
                                    >
                                        Cancel
                                    </button>
                                    <motion.button
                                        onClick={handleSubmit}
                                        disabled={submitting}
                                        whileHover={{ scale: submitting ? 1 : 1.03 }}
                                        whileTap={{ scale: 0.96 }}
                                        className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                                    >
                                        {submitting ? (
                                            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting…</>
                                        ) : (
                                            <><Flag size={14} /> Submit Report</>
                                        )}
                                    </motion.button>
                                </div>
                            </>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
