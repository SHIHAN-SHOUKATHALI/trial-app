// MessageSearch.js
import React, { useState, useMemo } from "react";
import { searchMessages, paginate } from "./SearchUtils";

export default function MessageSearch({ allMessages, channels, friends, closeSearch }) {
  const [keyword, setKeyword] = useState("");
  const [sender, setSender] = useState("");
  const [channelId, setChannelId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filteredMessages = useMemo(() => {
    return searchMessages({ messages: allMessages, keyword, sender, channelId, startDate, endDate });
  }, [allMessages, keyword, sender, channelId, startDate, endDate]);

  const paginatedMessages = useMemo(
    () => paginate(filteredMessages, page, pageSize),
    [filteredMessages, page, pageSize]
  );

  const totalPages = Math.ceil(filteredMessages.length / pageSize) || 1;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-start pt-20 z-[9999]" onClick={(e) => e.target === e.currentTarget && closeSearch()}>
      <div className="bg-[#1a1a1a] text-white rounded-xl w-full max-w-3xl p-6 shadow-2xl border border-red-600/30 flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-red-500">Search Workspace</h2>
          <button onClick={closeSearch} className="text-gray-400 hover:text-white transition cursor-pointer">✕</button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 bg-[#2a2a2a]/50 p-4 rounded-lg">
          <input
            placeholder="Search keyword..."
            value={keyword}
            onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
            className="p-2 rounded bg-[#2a2a2a] text-white border border-white/5 focus:border-red-600 outline-none placeholder-gray-500 transition text-sm"
          />

          <select
            value={sender}
            onChange={(e) => { setSender(e.target.value); setPage(1); }}
            className="p-2 rounded bg-[#2a2a2a] text-white border border-white/5 focus:border-red-600 outline-none transition text-sm"
          >
            <option value="">Any Sender</option>
            {friends.map((f) => (
              <option key={f._id || f.id} value={f.username || f.name}>
                {f.username || f.name}
              </option>
            ))}
          </select>

          <select
            value={channelId}
            onChange={(e) => { setChannelId(e.target.value); setPage(1); }}
            className="p-2 rounded bg-[#2a2a2a] text-white border border-white/5 focus:border-red-600 outline-none transition text-sm"
          >
            <option value="">In Any Channel</option>
            {channels.map((c) => (
              <option key={c._id || c.id} value={c._id || c.id}>#{c.name}</option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
              className="flex-1 p-2 rounded bg-[#2a2a2a] text-white border border-white/5 focus:border-red-600 outline-none text-xs"
            />
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-red-600">
          {paginatedMessages.length === 0 ? (
            <div className="h-40 flex flex-col items-center justify-center text-gray-500">
              <p className="text-lg">No matches found</p>
              <p className="text-sm italic">Try adjusting your filters</p>
            </div>
          ) : (
            paginatedMessages.map((msg) => (
              <div key={msg._id || msg.id} className="p-3 rounded-lg bg-[#2a2a2a] border border-white/5 hover:border-red-600/30 transition group">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-sm text-red-500 group-hover:text-red-400 transition">
                    {msg.author?.username || "Unknown System"}
                  </span>
                  <span className="text-gray-500 text-[10px] uppercase tracking-tighter">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">{msg.content}</div>

                {msg.fileData && (
                  <div className="mt-3 bg-black/20 p-2 rounded border border-white/5 inline-block">
                    {msg.fileType?.startsWith("image/") ? (
                      <img src={msg.fileData} alt="" className="max-w-xs max-h-48 rounded shadow-lg" />
                    ) : msg.fileType?.startsWith("video/") ? (
                      <video src={msg.fileData} controls className="max-w-xs max-h-48 rounded shadow-lg" />
                    ) : (
                      <a href={msg.fileData} download={msg.fileName} className="text-red-500 text-xs hover:underline flex items-center gap-2">
                        📎 {msg.fileName || "Download Attachment"}
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Pagination Footer */}
        {filteredMessages.length > pageSize && (
          <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-1.5 bg-[#2a2a2a] rounded-lg text-sm disabled:opacity-30 hover:bg-red-600 transition"
            >
              Previous
            </button>
            <span className="text-sm font-medium text-gray-400 tracking-widest">
              PAGE <span className="text-white">{page}</span> / {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-1.5 bg-[#2a2a2a] rounded-lg text-sm disabled:opacity-30 hover:bg-red-600 transition"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
