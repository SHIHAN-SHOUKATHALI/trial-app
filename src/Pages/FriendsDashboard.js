import React, { useState } from "react";
import { User, MessageCircle, UserPlus, MoreVertical, Check, X, ShieldOff, Ban } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AddFriendModal from "./AddFriendModal";
import { useToast } from "./Toast";

const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.07 } },
};

const cardVariants = {
    hidden: { opacity: 0, y: 14, scale: 0.97 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 22 } },
};

export default function FriendsDashboard({
    friends = [],
    setActiveDM,
    userProfile,
    onAddFriend,
    notifications = [],
    onAcceptFriendRequest,
    onDeclineFriendRequest,
    blockedUsers = [],
    blockUser,
    unblockUser
}) {
    const [showAddModal, setShowAddModal] = useState(false);
    const [activeTab, setActiveTab] = useState("Online"); // "Online", "All", "Pending", "Blocked"
    const [menuOpenId, setMenuOpenId] = useState(null);
    const toast = useToast();

    const handleAddFriend = async (uniqueId) => {
        await onAddFriend(uniqueId);
        toast.show(`Friend request sent! 🎉`, "success");
    };

    // Derived lists based on tab
    const getDisplayedList = () => {
        switch (activeTab) {
            case "Online":
                return friends.filter(f => f.status && f.status !== "offline" && f.status !== "invisible");
            case "All":
                return friends;
            case "Pending":
                return notifications.filter(n => n.type === "friend_request" && !n.read);
            case "Blocked":
                return blockedUsers;
            default:
                return [];
        }
    };

    const displayedItems = getDisplayedList();

    // Helper to render tabs
    const renderHeaderTab = (label) => (
        <span
            onClick={() => setActiveTab(label)}
            className={`cursor-pointer px-2 py-0.5 rounded transition ${activeTab === label ? "text-white bg-gray-700/50" : "hover:text-gray-200"}`}
        >
            {label}
            {label === "Pending" && notifications.filter(n => n.type === "friend_request" && !n.read).length > 0 && (
                <span className="ml-1 bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                    {notifications.filter(n => n.type === "friend_request" && !n.read).length}
                </span>
            )}
        </span>
    );

    return (
        <div className="flex-1 bg-[#1a1a1a] flex flex-col text-white">
            <AddFriendModal
                show={showAddModal}
                onClose={() => setShowAddModal(false)}
                onAddFriend={handleAddFriend}
            />

            {/* HEADER */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="h-12 px-4 flex items-center gap-4 border-b border-black shadow-sm"
            >
                <div className="flex items-center gap-2 pr-4 border-r border-gray-800">
                    <User size={24} className="text-gray-400" />
                    <span className="font-bold">Friends</span>
                </div>
                <div className="flex items-center gap-4 text-sm font-medium text-gray-400">
                    {renderHeaderTab("Online")}
                    {renderHeaderTab("All")}
                    {renderHeaderTab("Pending")}
                    {renderHeaderTab("Blocked")}

                    <motion.button
                        whileHover={{ scale: 1.05, boxShadow: "0 0 16px rgba(34,197,94,0.4)" }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => setShowAddModal(true)}
                        className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 transition font-bold ml-2"
                    >
                        Add Friend
                    </motion.button>
                </div>
            </motion.div>

            {/* CONTENT */}
            <div className="flex-1 p-6 overflow-y-auto">
                <p className="text-gray-400 text-xs font-bold uppercase mb-4 tracking-wider">
                    {activeTab} — {displayedItems.length}
                </p>

                <AnimatePresence mode="wait">
                    {displayedItems.length === 0 ? (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center h-64 text-gray-500"
                        >
                            <motion.div
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <UserPlus size={52} className="mb-3 opacity-20" />
                            </motion.div>
                            <p>
                                {activeTab === "Online" ? "No one is online. Poke them!" :
                                    activeTab === "Pending" ? "No pending friend requests." :
                                        activeTab === "Blocked" ? "You haven't blocked anyone." :
                                            "No friends found. Start by adding some!"}
                            </p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="list"
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="space-y-1"
                        >
                            {displayedItems.map((item) => {
                                // If Pending tab, the items are Notification objects, else they are User objects
                                const isPending = activeTab === "Pending";
                                const entity = isPending ? item.sender : item;
                                const uniqueKey = item._id || item.id;

                                return (
                                    <motion.div
                                        key={uniqueKey}
                                        variants={cardVariants}
                                        layout
                                        whileHover={{ x: 4, backgroundColor: "rgba(55,65,81,0.5)" }}
                                        className="group flex items-center justify-between p-3 rounded-lg cursor-pointer border-t border-transparent hover:border-gray-700 transition-colors"
                                        onClick={() => !isPending && setActiveDM(entity)}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                {entity?.avatar
                                                    ? <img src={entity.avatar} alt="avatar" className="w-8 h-8 rounded-full" />
                                                    : (
                                                        <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-xs font-bold">
                                                            {(entity?.username || entity?.name || "U")[0].toUpperCase()}
                                                        </div>
                                                    )
                                                }
                                                {/* Pulsing status (only for friends list) */}
                                                {!isPending && entity?.status === "online" && (
                                                    <motion.span
                                                        style={{ position: "absolute", bottom: -1, right: -1, width: 10, height: 10 }}
                                                        animate={{ boxShadow: ["0 0 0 0 rgba(34,197,94,0.5)", "0 0 0 5px rgba(34,197,94,0)", "0 0 0 0 rgba(34,197,94,0)"] }}
                                                        transition={{ duration: 1.8, repeat: Infinity }}
                                                        className="w-2.5 h-2.5 rounded-full border-2 border-[#1a1a1a] bg-green-500"
                                                    />
                                                )}
                                                {!isPending && entity?.status !== "online" && (
                                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#1a1a1a] bg-gray-500" />
                                                )}
                                            </div>
                                            <div>
                                                <span className="font-bold text-gray-200">{entity?.username || entity?.name}</span>
                                                <p className="text-xs text-gray-500">
                                                    {isPending ? "Incoming Friend Request" :
                                                        (entity?.status === "online" ? "Online" : "Offline")}
                                                </p>
                                            </div>
                                        </div>

                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            whileHover={{ opacity: 1 }}
                                            className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity relative"
                                        >
                                            {isPending ? (
                                                <div className="flex gap-2">
                                                    <motion.button
                                                        whileHover={{ scale: 1.15 }}
                                                        whileTap={{ scale: 0.88 }}
                                                        onClick={(e) => { e.stopPropagation(); onAcceptFriendRequest(uniqueKey); }}
                                                        className="bg-green-600 p-2 rounded-full text-white transition shadow-sm"
                                                        title="Accept"
                                                    >
                                                        <Check size={18} />
                                                    </motion.button>
                                                    <motion.button
                                                        whileHover={{ scale: 1.15 }}
                                                        whileTap={{ scale: 0.88 }}
                                                        onClick={(e) => { e.stopPropagation(); onDeclineFriendRequest(uniqueKey); }}
                                                        className="bg-gray-700 p-2 rounded-full text-white hover:bg-red-600 transition shadow-sm"
                                                        title="Decline"
                                                    >
                                                        <X size={18} />
                                                    </motion.button>
                                                </div>
                                            ) : activeTab === "Blocked" ? (
                                                <motion.button
                                                    whileHover={{ scale: 1.12, color: "#f87171" }}
                                                    whileTap={{ scale: 0.88 }}
                                                    onClick={(e) => { e.stopPropagation(); unblockUser(uniqueKey); }}
                                                    className="bg-[#2a2d31] border border-red-600/30 p-2 rounded-full text-gray-400 hover:bg-red-600/10 transition"
                                                    title="Unblock User"
                                                >
                                                    <ShieldOff size={18} />
                                                </motion.button>
                                            ) : (
                                                <>
                                                    <motion.button
                                                        whileHover={{ scale: 1.12, color: "#4ade80" }}
                                                        whileTap={{ scale: 0.88 }}
                                                        onClick={(e) => { e.stopPropagation(); setActiveDM(entity); }}
                                                        className="bg-[#2a2d31] p-2 rounded-full text-gray-400 transition"
                                                        title="Message"
                                                    >
                                                        <MessageCircle size={18} />
                                                    </motion.button>

                                                    <div className="relative">
                                                        <motion.button
                                                            whileHover={{ scale: 1.12 }}
                                                            whileTap={{ scale: 0.88 }}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setMenuOpenId(menuOpenId === uniqueKey ? null : uniqueKey);
                                                            }}
                                                            className="bg-[#2a2d31] p-2 rounded-full text-gray-400 hover:text-white transition"
                                                            title="More options"
                                                        >
                                                            <MoreVertical size={18} />
                                                        </motion.button>

                                                        <AnimatePresence>
                                                            {menuOpenId === uniqueKey && (
                                                                <motion.div
                                                                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                                                    className="absolute right-0 top-full mt-2 w-32 bg-[#1a1a1a] border border-white/10 rounded shadow-xl z-50 overflow-hidden"
                                                                >
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); blockUser(uniqueKey); setMenuOpenId(null); }}
                                                                        className="w-full flex items-center gap-2 p-2 text-red-500 hover:bg-red-600 hover:text-white text-xs font-bold transition"
                                                                    >
                                                                        <Ban size={14} /> Block
                                                                    </button>
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                </>
                                            )}
                                        </motion.div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
