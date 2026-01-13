// utils/searchUtils.js

// Filter messages by keyword, sender, channel, date range
export function searchMessages({ messages, keyword, sender, channelId, startDate, endDate }) {
  return messages
    .filter((msg) => {
      if (keyword && !msg.text.toLowerCase().includes(keyword.toLowerCase())) return false;
      if (sender && msg.user !== sender) return false;
      if (channelId && msg.channelId !== Number(channelId)) return false;
      if (startDate && new Date(msg.createdAt) < new Date(startDate)) return false;
      if (endDate && new Date(msg.createdAt) > new Date(endDate)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // newest first
}

// Paginate results
export function paginate(items, page = 1, pageSize = 20) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
