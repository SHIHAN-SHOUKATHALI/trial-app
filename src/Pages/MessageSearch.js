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
  const pageSize = 20;

  const filteredMessages = useMemo(() => {
    return searchMessages({ messages: allMessages, keyword, sender, channelId, startDate, endDate });
  }, [allMessages, keyword, sender, channelId, startDate, endDate]);

  const paginatedMessages = useMemo(
    () => paginate(filteredMessages, page, pageSize),
    [filteredMessages, page]
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-start pt-20 z-50">
      <div className="bg-[#2f3136] text-white rounded-lg w-full max-w-3xl p-4 shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">Search Messages</h2>
          <button onClick={closeSearch} className="text-red-500 font-bold">X</button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            placeholder="Keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="p-1 rounded bg-[#40444b] flex-1"
          />

          <select
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            className="p-1 rounded bg-[#40444b]"
          >
            <option value="">All Senders</option>
            {friends.map((f) => (
              <option key={f.id} value={f.name}>{f.name}</option>
            ))}
          </select>

          <select
            value={channelId}
            onChange={(e) => setChannelId(e.target.value)}
            className="p-1 rounded bg-[#40444b]"
          >
            <option value="">All Channels</option>
            {channels.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="p-1 rounded bg-[#40444b]"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="p-1 rounded bg-[#40444b]"
          />
        </div>

        {/* Results */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {paginatedMessages.map((msg) => (
            <div key={msg.id} className="p-2 rounded bg-[#40444b]">
              <div className="flex justify-between">
                <span className="font-bold">{msg.user}</span>
                <span className="text-gray-400 text-xs">{new Date(msg.createdAt).toLocaleString()}</span>
              </div>
              <div>{msg.text}</div>

              {msg.attachments?.length > 0 && (
                <div className="flex gap-2 flex-wrap mt-1">
                  {msg.attachments.map((file) => (
                    <div key={file.id} className="p-1 border border-gray-600 rounded bg-[#36393f]">
                      {file.type === "image" && (
                        <img
                          src={file.url}
                          alt={file.name || "Attachment image"}
                          className="w-24 h-24 object-cover rounded"
                        />
                      )}
                      {file.type === "video" && (
                        <video
                          src={file.url}
                          controls
                          className="w-24 h-24 rounded"
                        >
                          Your browser does not support the video tag.
                        </video>
                      )}
                      {file.type === "file" && (
                        <a
                          href={file.url}
                          download
                          className="text-indigo-400 underline"
                        >
                          {file.name}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-between mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-2 py-1 bg-gray-700 rounded"
          >
            Prev
          </button>
          <span>
            Page {page} / {Math.ceil(filteredMessages.length / pageSize)}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, Math.ceil(filteredMessages.length / pageSize)))}
            className="px-2 py-1 bg-gray-700 rounded"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
