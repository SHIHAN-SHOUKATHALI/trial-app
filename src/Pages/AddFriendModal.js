import React, { useState } from "react";
import { X, UserPlus, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AddFriendModal({ show, onClose, onAddFriend }) {
    const [username, setUsername] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null); // { type: 'success' | 'error', message: string }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username.trim()) return;

        setLoading(true);
        setStatus(null);
        try {
            await onAddFriend(username.trim());
            setStatus({ type: "success", message: `Friend request sent to ${username}!` });
            setUsername("");
            setTimeout(() => {
                onClose();
                setStatus(null);
            }, 2000);
        } catch (err) {
            setStatus({
                type: "error",
                message: err.response?.data?.error || "Failed to add friend. Check the Unique ID and try again."
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {show && (
                <div className="fixed inset-0 flex items-center justify-center z-[100] px-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-md bg-[#313338] rounded-lg shadow-2xl overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <UserPlus className="text-green-500" size={24} />
                                    Add Friend
                                </h2>
                                <button
                                    onClick={onClose}
                                    className="text-gray-400 hover:text-white transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <p className="text-gray-400 text-sm mb-6">
                                You can add friends with their Unique ID (e.g., Z123456).
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="relative">
                                    <input
                                        id="add-friend-unique-id"
                                        name="addFriendUniqueId"
                                        autoFocus
                                        type="text"
                                        placeholder="Enter Unique ID (Z123456)"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="w-full bg-[#1e1f22] text-white p-3 rounded border border-transparent focus:border-green-500 outline-none transition-all pr-12"
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                                        <Search size={20} />
                                    </div>
                                </div>

                                <AnimatePresence mode="wait">
                                    {status && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className={`text-sm p-3 rounded ${status.type === "success"
                                                ? "bg-green-500/10 text-green-500 border border-green-500/20"
                                                : "bg-red-500/10 text-red-500 border border-red-500/20"
                                                }`}
                                        >
                                            {status.message}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex-1 py-2 text-white hover:underline transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading || !username.trim()}
                                        className="flex-[2] bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:opacity-50 text-white font-bold py-2 rounded transition-all flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            "Send Friend Request"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="bg-[#2b2d31] p-4 text-[10px] text-gray-500 text-center uppercase font-bold tracking-widest">
                            Friendship is magic
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
