import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, X, Hash, Volume2, Trash2, Edit2, Check } from "lucide-react";

export default function ChannelSettingsModal({ channel, onClose, onSave, onDelete }) {
    const [name, setName] = useState(channel?.name || "");
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (!name.trim()) return;
        setSaving(true);
        try {
            // Simulate/Handle API logic
            await onSave?.(channel._id || channel.id, { name: name.trim().toLowerCase().replace(/\s+/g, "-") });
            onClose();
        } finally {
            setSaving(false);
        }
    };

    const Icon = channel?.type === "voice" ? Volume2 : Hash;

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                <motion.div
                    className="w-full max-w-md bg-[#1a1a1a] rounded-xl border border-red-600/30 overflow-hidden shadow-2xl"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                >
                    {/* Header */}
                    <div className="p-4 border-b border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Settings size={20} className="text-gray-400" />
                            <h2 className="text-white font-bold">Channel Settings</h2>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-white transition">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-6 space-y-6">
                        <div className="flex items-center gap-3 bg-[#2a2a2a]/50 p-4 rounded-lg">
                            <div className="w-10 h-10 bg-red-600/20 rounded flex items-center justify-center text-red-500">
                                <Icon size={24} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">{channel?.type} Channel</p>
                                <p className="text-lg text-white font-semibold truncate">#{channel?.name}</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase">Channel Name</label>
                            <div className="relative">
                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="new-channel-name"
                                    className="w-full bg-[#2a2a2a] text-white p-3 rounded-lg border border-white/5 focus:border-red-600 outline-none transition"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                onClick={handleSave}
                                disabled={saving || !name.trim() || name === channel.name}
                                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg font-bold transition flex items-center justify-center gap-2 disabled:opacity-30"
                            >
                                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check size={18} />}
                                Save Overview
                            </button>

                            <button
                                onClick={() => {
                                    if (window.confirm("Are you sure you want to delete this channel? This cannot be undone.")) {
                                        onDelete?.(channel._id || channel.id);
                                        onClose();
                                    }
                                }}
                                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-transparent hover:bg-red-950/20 text-red-500 border border-red-900/30 rounded-lg font-bold transition"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
