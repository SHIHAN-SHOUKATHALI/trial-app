import React from "react";
import { User, MessageSquare, Plus } from "lucide-react";

export default function DMList({ friends = [], activeDM, setActiveDM, theme }) {
    return (
        <div className={`w-60 ${theme?.channelList || "bg-[#1a1a1a]"} h-full flex flex-col text-sm select-none`}>
            <div className="h-12 px-4 flex items-center border-b border-black shadow-sm group">
                <div className="flex items-center gap-2 flex-1">
                    <MessageSquare size={16} className="text-gray-400" />
                    <h1 className="font-bold text-white uppercase text-[11px] tracking-wider">Direct Messages</h1>
                </div>
                <button
                    className="text-gray-400 hover:text-gray-200 transition-colors opacity-0 group-hover:opacity-100"
                    title="Start a new message"
                >
                    <Plus size={16} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto pt-4 px-2 space-y-1">
                <div className="flex items-center gap-2 px-2 py-1.5 text-gray-400 hover:bg-red-900/20 hover:text-gray-200 cursor-pointer rounded mb-2">
                    <User size={20} />
                    <span className="font-medium">Friends</span>
                </div>

                {friends.map((friend) => (
                    <div
                        key={friend._id || friend.id}
                        onClick={() => setActiveDM(friend)}
                        className={`flex items-center gap-3 px-2 py-2 rounded cursor-pointer transition-colors
              ${(activeDM?._id || activeDM?.id) === (friend._id || friend.id)
                                ? "bg-red-600/30 text-white"
                                : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                            }`}
                    >
                        <div className="relative">
                            {friend.avatar ? (
                                <img src={friend.avatar} alt="avatar" className="w-8 h-8 rounded-full" />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold text-white">
                                    {(friend.username || friend.name || "U")[0].toUpperCase()}
                                </div>
                            )}
                            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#1a1a1a] ${friend.status === "online" ? "bg-green-500" : "bg-gray-500"}`} />
                        </div>
                        <div className="flex-1 truncate">
                            <p className="font-medium truncate">{friend.username || friend.name}</p>
                            {friend.customStatus && <p className="text-[10px] text-gray-500 truncate">{friend.customStatus}</p>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
