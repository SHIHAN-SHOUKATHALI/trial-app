import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Heart, MessageCircle, Send, Image, Trash2, X, MoreHorizontal,
    Home, Search, PlusSquare, ArrowLeft, Bookmark, Camera
} from "lucide-react";
import api from "../utils/api";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

/* ══════════════════════════════════════════════
   CREATE STORY MODAL
══════════════════════════════════════════════ */
function CreateStoryModal({ userProfile, onClose, onCreate }) {
    const [imageData, setImageData] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const fileRef = useRef();

    const handleImage = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            setImageData(ev.target.result);
            setPreview(ev.target.result);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async () => {
        if (!imageData) return;
        setLoading(true);
        await onCreate({ imageData });
        setLoading(false);
        onClose();
    };

    return (
        <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-xl"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
            <div className="w-full max-w-sm p-6 flex flex-col items-center">
                <h2 className="text-white font-black text-2xl mb-8 tracking-tighter">Create Story</h2>
                <div
                    onClick={() => fileRef.current?.click()}
                    className="w-full aspect-[9/16] bg-[#1a1a1a] rounded-[40px] border-2 border-dashed border-red-600/20 flex items-center justify-center overflow-hidden cursor-pointer mb-8 shadow-2xl ring-1 ring-white/10"
                >
                    {preview
                        ? <img src={preview} alt="story" className="w-full h-full object-cover" />
                        : <div className="text-center text-gray-500"><Camera size={48} className="mx-auto mb-3 opacity-20" /><p className="text-sm font-medium">Select a Photo</p></div>
                    }
                </div>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImage} />
                <div className="flex gap-4 w-full">
                    <button onClick={onClose} className="flex-1 py-4 bg-white/5 text-white rounded-2xl font-bold hover:bg-white/10 transition">Cancel</button>
                    <button onClick={handleSubmit} disabled={!imageData || loading} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold disabled:opacity-50 transition shadow-lg shadow-red-600/30">
                        {loading ? "Posting..." : "Share Story"}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

/* ══════════════════════════════════════════════
   STORY VIEWER
══════════════════════════════════════════════ */
function StoryViewer({ storyUser, onClose }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const stories = storyUser.stories || [];

    useEffect(() => {
        const timer = setTimeout(() => {
            if (currentIndex < stories.length - 1) setCurrentIndex(c => c + 1);
            else onClose();
        }, 5000);
        return () => clearTimeout(timer);
    }, [currentIndex, stories, onClose]);

    const story = stories[currentIndex];

    return (
        <motion.div
            className="fixed inset-0 z-[70] bg-black flex flex-col items-center justify-center"
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
        >
            <div className="absolute top-4 left-4 right-4 flex gap-1 z-50">
                {stories.map((_, i) => (
                    <div key={i} className="flex-1 h-0.5 bg-white/20 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-white"
                            initial={{ width: "0%" }}
                            animate={{ width: i === currentIndex ? "100%" : i < currentIndex ? "100%" : "0%" }}
                            transition={{ duration: i === currentIndex ? 5 : 0, ease: "linear" }}
                        />
                    </div>
                ))}
            </div>

            <div className="absolute top-8 left-6 flex items-center gap-3 z-50">
                <Avatar user={storyUser.author} size={10} />
                <div>
                    <p className="text-white text-sm font-bold shadow-sm">{storyUser.author?.username}</p>
                    <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">{timeAgo(story.createdAt)}</p>
                </div>
            </div>

            <button onClick={onClose} className="absolute top-8 right-6 text-white/50 hover:text-white z-50"><X size={28} /></button>

            <div className="w-full h-full flex items-center justify-center">
                <img src={story.imageData} alt="story" className="max-w-full max-h-full object-contain" />
            </div>

            <div className="absolute inset-0 flex">
                <div className="w-1/3 h-full cursor-pointer" onClick={() => currentIndex > 0 ? setCurrentIndex(c => c - 1) : null} />
                <div className="w-2/3 h-full cursor-pointer" onClick={() => currentIndex < stories.length - 1 ? setCurrentIndex(c => c + 1) : onClose()} />
            </div>
        </motion.div>
    );
}

/* ══════════════════════════════════════════════
   AVATAR COMPONENT
══════════════════════════════════════════════ */
function Avatar({ user, size = 9 }) {
    const s = `w-${size} h-${size}`;
    return user?.avatar
        ? <img src={user.avatar} alt={user.username} className={`${s} rounded-full object-cover ring-2 ring-red-600/40`} />
        : (
            <div className={`${s} rounded-full bg-gradient-to-br from-red-700 to-red-900 flex items-center justify-center text-white font-bold text-sm ring-2 ring-red-600/40`}>
                {(user?.username || "U")[0].toUpperCase()}
            </div>
        );
}

/* ══════════════════════════════════════════════
   TIME AGO HELPER
══════════════════════════════════════════════ */
function timeAgo(dateStr) {
    const now = Date.now();
    const then = new Date(dateStr).getTime();
    const diff = Math.floor((now - then) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

/* ══════════════════════════════════════════════
   POST CARD
══════════════════════════════════════════════ */
function PostCard({ post, userProfile, onLike, onComment, onDelete, onOpen }) {
    const [commentText, setCommentText] = useState("");
    const [showCommentBox, setShowCommentBox] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const userId = userProfile?.id || userProfile?._id;
    const isLiked = post.likes && post.likes.includes(userId);
    const isOwn = post.author?._id === userId || post.author?.id === userId;

    const handleComment = (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        onComment(post._id, commentText);
        setCommentText("");
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-[#1a1a1a] border border-white/5 rounded-2xl overflow-hidden shadow-xl"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-3 px-4">
                <div className="flex items-center gap-3">
                    <div className="p-[2px] rounded-full bg-gradient-to-tr from-red-600 to-pink-500">
                        <div className="p-[2px] bg-[#1a1a1a] rounded-full">
                            <Avatar user={post.author} size={9} />
                        </div>
                    </div>
                    <div>
                        <p className="text-white font-semibold text-sm">{post.author?.username}</p>
                        <p className="text-gray-500 text-xs">{timeAgo(post.createdAt)}</p>
                    </div>
                </div>
                <div className="relative">
                    {isOwn && (
                        <button onClick={() => setShowMenu(p => !p)} className="text-gray-500 hover:text-white transition p-1">
                            <MoreHorizontal size={18} />
                        </button>
                    )}
                    <AnimatePresence>
                        {showMenu && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="absolute right-0 top-8 w-32 bg-[#252525] border border-white/10 rounded-xl overflow-hidden shadow-xl z-50"
                            >
                                <button
                                    onClick={() => { onDelete(post._id); setShowMenu(false); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:bg-red-600 hover:text-white text-sm transition"
                                >
                                    <Trash2 size={14} /> Delete
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Image */}
            {post.imageData && (
                <div className="cursor-pointer" onClick={() => onOpen(post)}>
                    <img
                        src={post.imageData}
                        alt="post"
                        className="w-full max-h-[500px] object-cover"
                    />
                </div>
            )}

            {/* Content */}
            {post.content && (
                <div className="px-4 pt-3 pb-1">
                    <p className="text-gray-200 text-sm leading-relaxed">
                        <span className="font-semibold text-white mr-2">{post.author?.username}</span>
                        {post.content}
                    </p>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-4 px-4 pt-3 pb-2">
                <motion.button
                    whileTap={{ scale: 0.8 }}
                    onClick={() => onLike(post._id)}
                    className={`flex items-center gap-1.5 text-sm font-medium transition ${isLiked ? "text-red-500" : "text-gray-400 hover:text-white"}`}
                >
                    <motion.div animate={isLiked ? { scale: [1, 1.4, 1] } : {}}>
                        <Heart size={22} fill={isLiked ? "currentColor" : "none"} />
                    </motion.div>
                    <span>{post.likes?.length || 0}</span>
                </motion.button>

                <button
                    onClick={() => setShowCommentBox(p => !p)}
                    className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition"
                >
                    <MessageCircle size={22} />
                    <span>{post.comments?.length || 0}</span>
                </button>

                <button className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition ml-auto">
                    <Bookmark size={20} />
                </button>
            </div>

            {/* Comments Preview */}
            {post.comments?.length > 0 && (
                <div className="px-4 pb-2 space-y-1">
                    {post.comments.slice(-2).map((c, i) => (
                        <p key={i} className="text-xs text-gray-400">
                            <span className="font-semibold text-gray-200 mr-1">{c.author?.username}</span>
                            {c.text}
                        </p>
                    ))}
                    {post.comments.length > 2 && (
                        <button onClick={() => onOpen(post)} className="text-xs text-gray-600 hover:text-gray-400">
                            View all {post.comments.length} comments
                        </button>
                    )}
                </div>
            )}

            {/* Comment Input */}
            <AnimatePresence>
                {showCommentBox && (
                    <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleComment}
                        className="flex items-center gap-2 px-4 py-2 border-t border-white/5"
                    >
                        <Avatar user={userProfile} size={7} />
                        <input
                            value={commentText}
                            onChange={e => setCommentText(e.target.value)}
                            placeholder="Add a comment..."
                            className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 outline-none"
                            autoFocus
                        />
                        <button
                            type="submit"
                            disabled={!commentText.trim()}
                            className="text-red-500 disabled:text-gray-600 text-xs font-bold transition"
                        >
                            Post
                        </button>
                    </motion.form>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

/* ══════════════════════════════════════════════
   POST DETAIL MODAL
══════════════════════════════════════════════ */
function PostModal({ post, userProfile, onClose, onLike, onComment }) {
    const [commentText, setCommentText] = useState("");
    const userId = userProfile?.id || userProfile?._id;
    const isLiked = post.likes && post.likes.includes(userId);

    const handleComment = (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        onComment(post._id, commentText);
        setCommentText("");
    };

    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="bg-[#1a1a1a] rounded-2xl overflow-hidden flex w-[90vw] max-w-4xl max-h-[90vh] shadow-2xl"
                initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                onClick={e => e.stopPropagation()}
            >
                {/* Image Side */}
                {post.imageData && (
                    <div className="w-1/2 bg-black flex items-center">
                        <img src={post.imageData} alt="post" className="w-full object-contain max-h-[90vh]" />
                    </div>
                )}

                {/* Right Side */}
                <div className={`${post.imageData ? "w-1/2" : "w-full"} flex flex-col`}>
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-white/5">
                        <div className="flex items-center gap-3">
                            <Avatar user={post.author} size={9} />
                            <p className="text-white font-semibold text-sm">{post.author?.username}</p>
                        </div>
                        <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={20} /></button>
                    </div>

                    {/* Comments */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {post.content && (
                            <div className="flex gap-3">
                                <Avatar user={post.author} size={7} />
                                <p className="text-sm text-gray-300">
                                    <span className="font-semibold text-white mr-2">{post.author?.username}</span>
                                    {post.content}
                                </p>
                            </div>
                        )}
                        {post.comments?.map((c, i) => (
                            <div key={i} className="flex gap-3 items-start">
                                <Avatar user={c.author} size={7} />
                                <div>
                                    <p className="text-sm text-gray-300">
                                        <span className="font-semibold text-white mr-2">{c.author?.username}</span>
                                        {c.text}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-0.5">{timeAgo(c.createdAt)}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="border-t border-white/5">
                        <div className="flex items-center gap-4 px-4 py-3">
                            <motion.button whileTap={{ scale: 0.8 }} onClick={() => onLike(post._id)}
                                className={`flex items-center gap-1.5 text-sm ${isLiked ? "text-red-500" : "text-gray-400 hover:text-white"} transition`}>
                                <Heart size={22} fill={isLiked ? "currentColor" : "none"} />
                                <span>{post.likes?.length || 0}</span>
                            </motion.button>
                        </div>
                        <form onSubmit={handleComment} className="flex items-center gap-2 px-4 pb-4">
                            <Avatar user={userProfile} size={7} />
                            <input
                                value={commentText}
                                onChange={e => setCommentText(e.target.value)}
                                placeholder="Add a comment..."
                                className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 outline-none"
                                autoFocus
                            />
                            <button type="submit" disabled={!commentText.trim()}
                                className="text-red-500 disabled:text-gray-600 text-xs font-bold">Post</button>
                        </form>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

/* ══════════════════════════════════════════════
   CREATE POST MODAL
══════════════════════════════════════════════ */
function CreatePostModal({ userProfile, onClose, onCreate }) {
    const [content, setContent] = useState("");
    const [imageData, setImageData] = useState(null);
    const [imageType, setImageType] = useState("");
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const fileRef = useRef();

    const handleImage = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            setImageData(ev.target.result);
            setImageType(file.type);
            setPreview(ev.target.result);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async () => {
        if (!content.trim() && !imageData) return;
        setLoading(true);
        await onCreate({ content: content.trim(), imageData, imageType });
        setLoading(false);
        onClose();
    };

    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="bg-[#1e1e1e] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
                initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><ArrowLeft size={20} /></button>
                    <h2 className="text-white font-bold text-sm">New Post</h2>
                    <button onClick={handleSubmit} disabled={loading || (!content.trim() && !imageData)}
                        className="text-red-500 disabled:text-gray-600 font-bold text-sm transition">
                        {loading ? "Sharing..." : "Share"}
                    </button>
                </div>

                {/* Image Picker */}
                <div
                    onClick={() => fileRef.current?.click()}
                    className="relative cursor-pointer overflow-hidden bg-[#141414] flex items-center justify-center"
                    style={{ minHeight: preview ? "auto" : 200 }}
                >
                    {preview
                        ? <img src={preview} alt="preview" className="w-full max-h-80 object-cover" />
                        : (
                            <div className="flex flex-col items-center gap-2 text-gray-600 py-12">
                                <Image size={40} />
                                <p className="text-sm">Tap to add a photo (optional)</p>
                            </div>
                        )
                    }
                    {preview && (
                        <button
                            onClick={e => { e.stopPropagation(); setPreview(null); setImageData(null); }}
                            className="absolute top-2 right-2 bg-black/60 rounded-full p-1 text-white"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImage} />

                {/* Caption */}
                <div className="flex gap-3 p-4">
                    <Avatar user={userProfile} size={9} />
                    <textarea
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="Write a caption..."
                        rows={3}
                        className="flex-1 bg-transparent outline-none text-sm text-gray-200 placeholder-gray-600 resize-none"
                    />
                </div>
            </motion.div>
        </motion.div>
    );
}

/* ══════════════════════════════════════════════
   MAIN COMMUNITY PAGE
══════════════════════════════════════════════ */
export default function Community({ userProfile }) {
    const [posts, setPosts] = useState([]);
    const [stories, setStories] = useState([]);
    const [openPost, setOpenPost] = useState(null);
    const [showCreate, setShowCreate] = useState(false);
    const [showCreateStory, setShowCreateStory] = useState(false);
    const [activeStoryGroup, setActiveStoryGroup] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [matchingAccounts, setMatchingAccounts] = useState([]); // New state for all matched users
    const [activeTab, setActiveTab] = useState("feed");
    const [loading, setLoading] = useState(true);
    const [viewUser, setViewUser] = useState(null);

    const fetchAll = useCallback(async () => {
        try {
            const [postRes, storyRes] = await Promise.all([
                api.get("/posts"),
                api.get("/stories")
            ]);
            setPosts(postRes.data);
            setStories(storyRes.data);
        } catch (e) { console.error("Failed to fetch community data:", e); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => {
        fetchAll();

        socket.on("new-post", (post) => setPosts(prev => [post, ...prev]));
        socket.on("new-story", (story) => setStories(prev => [story, ...prev]));
        socket.on("post-liked", ({ postId, likes }) => {
            setPosts(prev => prev.map(p => p._id === postId ? { ...p, likes } : p));
            setOpenPost(prev => prev && prev._id === postId ? { ...prev, likes } : prev);
        });
        socket.on("post-commented", (updated) => {
            setPosts(prev => prev.map(p => p._id === updated._id ? updated : p));
            setOpenPost(prev => prev && prev._id === updated._id ? updated : prev);
        });
        socket.on("post-deleted", (postId) => {
            setPosts(prev => prev.filter(p => p._id !== postId));
            setOpenPost(prev => prev && prev._id === postId ? null : prev);
        });

        return () => {
            socket.off("new-post");
            socket.off("new-story");
            socket.off("post-liked");
            socket.off("post-commented");
            socket.off("post-deleted");
        };
    }, [fetchAll]);

    useEffect(() => {
        if (!searchQuery.trim() || activeTab !== "explore") {
            setMatchingAccounts([]);
            return;
        }
        const delay = setTimeout(async () => {
            try {
                const res = await api.get(`/users/search?query=${searchQuery}`);
                setMatchingAccounts(res.data);
            } catch (e) { console.error("Search failed:", e); }
        }, 400);
        return () => clearTimeout(delay);
    }, [searchQuery, activeTab]);

    const handleCreate = async ({ content, imageData, imageType }) => {
        try {
            await api.post("/posts", { content, imageData, imageType });
        } catch (e) { console.error(e); }
    };

    const handleCreateStory = async ({ imageData }) => {
        try {
            await api.post("/stories", { imageData });
        } catch (e) { console.error(e); }
    };

    const handleLike = async (postId) => {
        try {
            await api.post(`/posts/${postId}/like`);
        } catch (e) { console.error(e); }
    };

    const handleComment = async (postId, text) => {
        try {
            await api.post(`/posts/${postId}/comment`, { text });
        } catch (e) { console.error(e); }
    };

    const handleDelete = async (postId) => {
        try {
            await api.delete(`/posts/${postId}`);
        } catch (e) { console.error(e); }
    };

    const userId = userProfile?.id || userProfile?._id;

    // Group stories by author
    const storyGroups = stories.reduce((groups, s) => {
        const authId = s.author?._id || s.author?.id;
        if (!groups[authId]) groups[authId] = { author: s.author, stories: [] };
        groups[authId].stories.push(s);
        return groups;
    }, {});

    // FIND UNIQUE USERS
    const uniqueUsers = Array.from(new Set(posts.map(p => p.author?._id))).map(id => {
        return posts.find(p => p.author?._id === id)?.author;
    }).filter(u => u && u.username);

    const matchingUsers = searchQuery.trim()
        ? uniqueUsers.filter(u => u.username.toLowerCase().includes(searchQuery.toLowerCase()))
        : [];

    const filteredPosts = posts.filter(p => {
        if (viewUser) return p.author?._id === viewUser._id;
        if (activeTab === "mine") return p.author?._id === userId;
        if (activeTab === "explore") {
            return p.author?.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.content?.toLowerCase().includes(searchQuery.toLowerCase());
        }
        return true; // Feed tab
    });

    const myPosts = posts.filter(p => p.author?._id === userId);

    return (
        <div className="flex-1 h-screen bg-[#121212] flex flex-col overflow-hidden">
            {/* TOP NAV */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-[#0f0f0f]">
                <div className="flex items-center gap-2">
                    <img src="/zyrix-logo-v3.jpg" alt="Zyrix" className="w-7 h-7 rounded-lg object-cover" />
                    <span className="text-white font-bold text-lg tracking-wide">Community</span>
                </div>
                <div className="flex items-center gap-3">
                    <motion.button
                        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                        onClick={() => setShowCreate(true)}
                        className="text-gray-400 hover:text-white transition"
                    >
                        <PlusSquare size={26} />
                    </motion.button>
                </div>
            </div>

            {/* TABS */}
            <div className="flex border-b border-white/5 bg-[#0f0f0f]">
                {[{ key: "feed", label: "Feed", Icon: Home }, { key: "explore", label: "Explore", Icon: Search }].map(({ key, label, Icon }) => (
                    <button
                        key={key}
                        onClick={() => { setActiveTab(key); setViewUser(null); setSearchQuery(""); }}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold uppercase tracking-wider transition border-b-2 ${activeTab === key && !viewUser ? "border-red-600 text-red-500" : "border-transparent text-gray-600 hover:text-gray-400"
                            }`}
                    >
                        <Icon size={16} /> {label}
                    </button>
                ))}
                <button
                    onClick={() => { setActiveTab("mine"); setViewUser(null); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold uppercase tracking-wider transition border-b-2 ${activeTab === "mine" && !viewUser ? "border-red-600 text-red-500" : "border-transparent text-gray-600 hover:text-gray-400"
                        }`}
                >
                    <Avatar user={userProfile} size={5} /> My Posts
                </button>
            </div>

            {/* SEARCH (Explore tab) */}
            {activeTab === "explore" && !viewUser && (
                <div className="px-4 py-3 bg-[#0f0f0f] border-b border-white/5">
                    <div className="flex items-center gap-2 bg-[#1e1e1e] rounded-xl px-3 py-2">
                        <Search size={16} className="text-gray-500" />
                        <input
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search people or posts..."
                            className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 outline-none"
                        />
                    </div>
                </div>
            )}

            {/* CONTENT */}
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full" />
                    </div>
                ) : (
                    <div className="max-w-lg mx-auto py-4 px-3 space-y-5">

                        {/* VIEW USER HEADER (Profile Card) */}
                        {viewUser && (
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1e1e1e] p-7 rounded-[32px] border border-white/10 mb-8 shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 to-amber-500" />
                                <div className="flex flex-col md:flex-row items-center gap-6">
                                    <div className="relative">
                                        <Avatar user={viewUser} size={24} />
                                        <div className={`absolute bottom-1 right-1 w-6 h-6 rounded-full border-4 border-[#1e1e1e] ${viewUser.status === 'online' ? 'bg-emerald-500' : 'bg-gray-600'}`} />
                                    </div>
                                    <div className="flex-1 text-center md:text-left">
                                        <h2 className="text-3xl font-black text-white mb-2 flex items-center gap-2 justify-center md:justify-start">
                                            {viewUser.username}
                                            {viewUser.status === 'online' && <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold uppercase">Live</span>}
                                        </h2>
                                        {viewUser.bio && <p className="text-gray-400 text-sm mb-4 italic">"{viewUser.bio}"</p>}
                                        <div className="flex gap-6 justify-center md:justify-start">
                                            <div className="text-center">
                                                <p className="text-white font-black text-lg">{posts.filter(p => p.author?._id === viewUser._id).length}</p>
                                                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Posts</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-white font-black text-lg">{Math.floor(Math.random() * 150 + 50)}</p>
                                                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Followers</p>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setViewUser(null)} className="md:ml-auto p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-gray-400 hover:text-white transition">
                                        <ArrowLeft size={24} />
                                    </button>
                                </div>
                                {viewUser.customStatus && (
                                    <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-center md:justify-start gap-2">
                                        <span className="text-gray-600">⚡</span>
                                        <span className="text-gray-400 text-xs font-medium">{viewUser.customStatus}</span>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* FOUND ACCOUNTS (Exploer Results) */}
                        {activeTab === "explore" && matchingAccounts.length > 0 && !viewUser && (
                            <div className="space-y-4 pb-6 pt-2">
                                <div className="flex items-center justify-between px-1">
                                    <h3 className="text-[11px] font-black text-gray-500 uppercase tracking-widest">Found Users</h3>
                                    <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full">{matchingAccounts.length}</span>
                                </div>
                                <div className="flex gap-4 overflow-x-auto no-scrollbar py-2">
                                    {matchingAccounts.map(u => (
                                        <motion.div
                                            key={u._id}
                                            whileHover={{ y: -6, scale: 1.05 }}
                                            onClick={() => setViewUser(u)}
                                            className="flex flex-col items-center gap-3 p-4 bg-[#1e1e1e] rounded-[24px] border border-white/10 cursor-pointer min-w-[120px] shadow-lg transition-all"
                                        >
                                            <div className="relative">
                                                <Avatar user={u} size={16} />
                                                <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#1e1e1e] ${u.status === 'online' ? 'bg-emerald-500' : 'bg-gray-600'}`} />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xs text-white font-black truncate w-24">{u.username}</p>
                                                <p className="text-[9px] text-gray-500 font-bold uppercase mt-1">View Profile</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                                <div className="h-[1px] bg-white/5 w-full mt-4" />
                            </div>
                        )}

                        {/* Stories Row */}
                        {activeTab === "feed" && !viewUser && (
                            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar border-b border-white/5">
                                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                                    <motion.div
                                        whileHover={{ scale: 1.05 }} onClick={() => setShowCreateStory(true)}
                                        className="w-16 h-16 rounded-full bg-[#1e1e1e] border-2 border-dashed border-red-600/50 flex items-center justify-center cursor-pointer relative"
                                    >
                                        <div className="absolute -bottom-1 -right-1 bg-red-600 rounded-full border-2 border-[#121212] p-0.5 text-white z-10">
                                            <PlusSquare size={14} />
                                        </div>
                                        <Avatar user={userProfile} size={16} />
                                    </motion.div>
                                    <span className="text-gray-500 text-[10px] font-bold uppercase tracking-tighter">Your Story</span>
                                </div>
                                {Object.values(storyGroups).map(group => (
                                    <div key={group.author?._id || group.author?.id} className="flex flex-col items-center gap-2 flex-shrink-0">
                                        <motion.div
                                            whileHover={{ scale: 1.05 }}
                                            onClick={() => setActiveStoryGroup(group)}
                                            className="p-[3px] rounded-full bg-gradient-to-tr from-red-600 to-amber-500 cursor-pointer shadow-lg shadow-red-600/10"
                                        >
                                            <div className="p-[2.5px] bg-[#121212] rounded-full">
                                                <Avatar user={group.author} size={16} />
                                            </div>
                                        </motion.div>
                                        <span className="text-gray-400 text-[10px] font-bold tracking-tighter truncate w-16 text-center">{group.author?.username}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Posts */}
                        <AnimatePresence>
                            {filteredPosts.length === 0 ? (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-gray-600">
                                    <PlusSquare size={52} className="mb-3 opacity-20" />
                                    <p className="text-sm">No posts found.</p>
                                </motion.div>
                            ) : (
                                filteredPosts.map(post => (
                                    <PostCard
                                        key={post._id}
                                        post={post}
                                        userProfile={userProfile}
                                        onLike={handleLike}
                                        onComment={handleComment}
                                        onDelete={handleDelete}
                                        onOpen={setOpenPost}
                                    />
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            {/* Modals */}
            <AnimatePresence>
                {showCreate && (
                    <CreatePostModal userProfile={userProfile} onClose={() => setShowCreate(false)} onCreate={handleCreate} />
                )}
                {showCreateStory && (
                    <CreateStoryModal userProfile={userProfile} onClose={() => setShowCreateStory(false)} onCreate={handleCreateStory} />
                )}
                {activeStoryGroup && (
                    <StoryViewer storyUser={activeStoryGroup} onClose={() => setActiveStoryGroup(null)} />
                )}
                {openPost && (
                    <PostModal post={openPost} userProfile={userProfile} onClose={() => setOpenPost(null)} onLike={handleLike} onComment={handleComment} />
                )}
            </AnimatePresence>
        </div>
    );
}
