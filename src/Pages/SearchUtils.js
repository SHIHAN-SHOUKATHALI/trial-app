// SearchUtils.js

/**
 * Filter messages by keyword, senderName, channelId, and date range.
 * Matches current Zyrix server.js message schema.
 */
export function searchMessages({ messages, keyword, sender, channelId, startDate, endDate }) {
  if (!messages || !Array.isArray(messages)) return [];

  return messages
    .filter((msg) => {
      // Content check
      if (keyword) {
        const text = (msg.content || "").toLowerCase();
        if (!text.includes(keyword.toLowerCase())) return false;
      }

      // Sender check (Handles both object and string author format)
      if (sender) {
        const authorName = msg.author?.username || msg.author || "";
        if (authorName !== sender) return false;
      }

      // Channel check
      if (channelId) {
        const cid = msg.channel?._id || msg.channel || "";
        if (cid !== channelId) return false;
      }

      // Date check
      const msgDate = new Date(msg.createdAt);
      if (startDate && msgDate < new Date(startDate)) return false;
      if (endDate && msgDate > new Date(endDate)) return false;

      return true;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // newest first
}

/**
 * Paginate an array of items.
 */
export function paginate(items, page = 1, pageSize = 20) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
