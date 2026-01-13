export function trackChannelVisit(channelId) {
  const data = JSON.parse(localStorage.getItem("activity") || "{}");
  data[channelId] = (data[channelId] || 0) + 1;
  localStorage.setItem("activity", JSON.stringify(data));
}

export function getChannelActivity() {
  return JSON.parse(localStorage.getItem("activity") || "{}");
}
