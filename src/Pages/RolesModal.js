import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, Plus, Trash2, Edit2, Users, Save } from "lucide-react";
import api from "../utils/api";

const PERMISSION_CONFIG = [
    { key: "manage_server", label: "Manage Server", desc: "Allow renaming or deleting server" },
    { key: "manage_channels", label: "Manage Channels", desc: "Create, edit, or delete channels" },
    { key: "manage_roles", label: "Manage Roles", desc: "Create or edit roles" },
    { key: "kick_members", label: "Kick Members", desc: "Remove members from the server" },
    { key: "send_messages", label: "Send Messages", desc: "Allows sending chat messages" },
    { key: "delete_messages", label: "Delete Messages", desc: "Allows deleting other user's messages" }
];

export default function RolesModal({ server, onClose, onServerUpdate, userProfile }) {
    const [roles, setRoles] = useState(server.roles || []);
    const [memberRoles, setMemberRoles] = useState(server.memberRoles || {});
    const [activeTab, setActiveTab] = useState("roles"); // roles | members

    // Role Edit state
    const [editingRole, setEditingRole] = useState(null);

    // Assign Roles state
    const [selectedMember, setSelectedMember] = useState(null);

    const isOwner = server.owner === userProfile?.id || server.owner === userProfile?._id;

    const handleCreateRole = async () => {
        try {
            const res = await api.post(`/servers/${server._id || server.id}/roles`, {
                name: "New Role",
                color: "#99aab5",
                permissions: { send_messages: true }
            });
            setRoles([...roles, res.data]);
            setEditingRole(res.data);
        } catch (e) { console.error(e); }
    };

    const handleUpdateRole = async (roleId, updates) => {
        try {
            const res = await api.put(`/servers/${server._id || server.id}/roles/${roleId}`, updates);
            setRoles(roles.map(r => r._id === roleId ? res.data : r));
            if (editingRole?._id === roleId) setEditingRole(res.data);
        } catch (e) { console.error(e); }
    };

    const handleDeleteRole = async (roleId) => {
        try {
            await api.delete(`/servers/${server._id || server.id}/roles/${roleId}`);
            setRoles(roles.filter(r => r._id !== roleId));
            if (editingRole?._id === roleId) setEditingRole(null);
            // Optional: Clean up memberRoles locally
            const updatedMRoles = { ...memberRoles };
            for (const uid in updatedMRoles) {
                updatedMRoles[uid] = updatedMRoles[uid].filter(id => id !== roleId);
            }
            setMemberRoles(updatedMRoles);
        } catch (e) { console.error(e); }
    };

    const handleAssignRoles = async (userId, roleIds) => {
        try {
            const res = await api.post(`/servers/${server._id || server.id}/members/${userId}/roles`, { roleIds });
            setMemberRoles({ ...memberRoles, [userId]: res.data.memberRoles });
        } catch (e) { console.error(e); }
    };

    if (!isOwner) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <div className="bg-[#1a1a1a] p-6 rounded-lg border border-red-600/30 w-[400px]">
                    <h2 className="text-red-500 font-bold mb-4">Access Denied</h2>
                    <p className="text-gray-300">Only the server owner can manage roles right now.</p>
                    <button onClick={onClose} className="mt-4 bg-gray-700 px-4 py-2 rounded text-white">Close</button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-[#1a1a1a] rounded-xl shadow-2xl border border-[#333] w-full max-w-4xl h-[80vh] flex overflow-hidden flex-col"
            >
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#111]">
                    <div className="flex items-center gap-2 text-white font-bold">
                        <Shield className="text-indigo-400" />
                        Server Roles — {server.name}
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><X /></button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar Tabs */}
                    <div className="w-48 bg-[#111] border-r border-white/5 p-4 flex flex-col gap-2">
                        <button
                            onClick={() => { setActiveTab("roles"); setEditingRole(null); }}
                            className={`flex items-center gap-2 p-2 rounded text-sm transition ${activeTab === "roles" ? "bg-indigo-600/20 text-indigo-400" : "text-gray-400 hover:bg-white/5"}`}
                        >
                            <Shield size={16} /> Roles
                        </button>
                        <button
                            onClick={() => { setActiveTab("members"); setSelectedMember(null); }}
                            className={`flex items-center gap-2 p-2 rounded text-sm transition ${activeTab === "members" ? "bg-indigo-600/20 text-indigo-400" : "text-gray-400 hover:bg-white/5"}`}
                        >
                            <Users size={16} /> Members
                        </button>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 bg-[#1a1a1a] flex">
                        {activeTab === "roles" && (
                            <>
                                {/* Roles List */}
                                <div className="w-64 border-r border-white/5 p-4 flex flex-col h-full bg-[#181818]">
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-gray-300 font-bold text-sm">ROLES</span>
                                        <button onClick={handleCreateRole} className="text-indigo-400 hover:text-indigo-300" title="Create Role"><Plus size={16} /></button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto space-y-1">
                                        {roles.map(role => (
                                            <div
                                                key={role._id}
                                                onClick={() => setEditingRole(role)}
                                                className={`group flex items-center gap-2 p-2 rounded cursor-pointer transition ${editingRole?._id === role._id ? "bg-white/10 text-white" : "text-gray-400 hover:bg-white/5"}`}
                                            >
                                                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: role.color }} />
                                                <span className="flex-1 truncate text-sm">{role.name}</span>
                                                {!role.isDefault && (
                                                    <button onClick={(e) => { e.stopPropagation(); handleDeleteRole(role._id); }} className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400">
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Role Editor */}
                                <div className="flex-1 p-6 overflow-y-auto">
                                    {editingRole ? (
                                        <div className="max-w-xl mx-auto space-y-6">
                                            <div className="flex items-end gap-4">
                                                <div className="flex-1 space-y-1">
                                                    <label className="text-xs font-bold text-gray-400 uppercase">Role Name</label>
                                                    <input
                                                        disabled={editingRole.isDefault}
                                                        className="w-full bg-[#111] border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 disabled:opacity-50"
                                                        value={editingRole.name}
                                                        onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-xs font-bold text-gray-400 uppercase">Color</label>
                                                    <input
                                                        type="color"
                                                        className="bg-[#111] rounded cursor-pointer w-10 h-10 border-0 p-1"
                                                        value={editingRole.color}
                                                        onChange={(e) => setEditingRole({ ...editingRole, color: e.target.value })}
                                                    />
                                                </div>
                                                <button
                                                    onClick={() => handleUpdateRole(editingRole._id, { name: editingRole.name, color: editingRole.color, permissions: editingRole.permissions })}
                                                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 flex items-center gap-2 rounded font-medium h-10"
                                                >
                                                    <Save size={16} /> Save Changes
                                                </button>
                                            </div>

                                            <div className="space-y-4">
                                                <h3 className="text-gray-300 font-bold border-b border-white/10 pb-2">Permissions</h3>
                                                <div className="grid gap-2">
                                                    {PERMISSION_CONFIG.map(perm => {
                                                        // Only server owner has "manage_server" natively, but let's allow assignment
                                                        const isGranted = editingRole.permissions[perm.key] || false;

                                                        // Don't let default role manage everything
                                                        const disabled = editingRole.isDefault && (perm.key === "manage_server" || perm.key === "manage_roles" || perm.key === "manage_channels");

                                                        return (
                                                            <div key={perm.key} className={`flex items-center justify-between p-3 rounded bg-[#111] border border-white/5 ${disabled ? "opacity-50" : ""}`}>
                                                                <div>
                                                                    <p className="text-gray-200 font-medium text-sm">{perm.label}</p>
                                                                    <p className="text-gray-500 text-xs">{perm.desc}</p>
                                                                </div>
                                                                <button
                                                                    disabled={disabled}
                                                                    onClick={() => {
                                                                        const newPerms = { ...editingRole.permissions, [perm.key]: !isGranted };
                                                                        setEditingRole({ ...editingRole, permissions: newPerms });
                                                                    }}
                                                                    className={`w-12 h-6 rounded-full p-1 transition-colors ${isGranted ? "bg-indigo-500" : "bg-gray-600"}`}
                                                                >
                                                                    <motion.div
                                                                        layout
                                                                        className={`w-4 h-4 bg-white rounded-full ${isGranted ? "ml-auto" : ""}`}
                                                                    />
                                                                </button>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-gray-500">
                                            Select a role to edit its permissions or create a new one.
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {activeTab === "members" && (
                            <div className="flex w-full">
                                {/* Members List */}
                                <div className="w-64 border-r border-white/5 p-4 flex flex-col h-full bg-[#181818]">
                                    <span className="text-gray-300 font-bold text-sm mb-4">MEMBERS</span>
                                    <div className="flex-1 overflow-y-auto space-y-1">
                                        {server.members.map(member => (
                                            <div
                                                key={member._id}
                                                onClick={() => setSelectedMember(member)}
                                                className={`flex items-center gap-3 p-2 rounded cursor-pointer transition ${selectedMember?._id === member._id ? "bg-white/10 text-white" : "text-gray-400 hover:bg-white/5"}`}
                                            >
                                                <div className="w-6 h-6 rounded-full bg-gray-600 overflow-hidden flex-shrink-0">
                                                    {member.avatar ? <img src={member.avatar} alt="a" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] text-white">{(member.username || "U")[0]}</div>}
                                                </div>
                                                <span className="text-sm truncate">{member.username}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Role Assignment Editor */}
                                <div className="flex-1 p-6 overflow-y-auto">
                                    {selectedMember ? (
                                        <div className="max-w-md mx-auto">
                                            <div className="flex items-center gap-4 mb-6">
                                                <div className="w-12 h-12 rounded-full bg-gray-600 overflow-hidden">
                                                    {selectedMember.avatar ? <img src={selectedMember.avatar} alt="a" className="w-full h-full object-cover" /> : null}
                                                </div>
                                                <div>
                                                    <h2 className="text-xl font-bold text-white">{selectedMember.username}</h2>
                                                    <p className="text-sm text-gray-400">Assign roles</p>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                {roles.map(role => {
                                                    const userRoles = memberRoles[selectedMember._id] || [];
                                                    const hasRole = userRoles.includes(role._id) || role.isDefault; // everyone always has default

                                                    return (
                                                        <div key={role._id} className="flex items-center justify-between p-3 rounded bg-[#111] border border-white/5">
                                                            <div className="flex items-center gap-2">
                                                                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }} />
                                                                <span className={`text-sm ${hasRole ? "text-white" : "text-gray-400"}`}>{role.name}</span>
                                                            </div>
                                                            <button
                                                                disabled={role.isDefault}
                                                                onClick={() => {
                                                                    const newUserRoles = hasRole
                                                                        ? userRoles.filter(id => id !== role._id)
                                                                        : [...userRoles, role._id];
                                                                    handleAssignRoles(selectedMember._id, newUserRoles);
                                                                }}
                                                                className={`w-10 h-5 rounded-full p-1 transition-colors ${role.isDefault ? "opacity-50 cursor-not-allowed bg-indigo-500" : hasRole ? "bg-indigo-500" : "bg-gray-600"}`}
                                                            >
                                                                <motion.div layout className={`w-3 h-3 bg-white rounded-full ${hasRole ? "ml-auto" : ""}`} />
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-gray-500">
                                            Select a member to assign roles.
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
