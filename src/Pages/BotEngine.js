import { botRules } from "./BotRules";

export function runBotEngine({
  message,
  channel,
  sendMessage,
}) {
  if (!message || !channel) return;

  botRules.forEach((rule) => {
    if (
      rule.trigger === message.text &&
      rule.channelId === channel.id
    ) {
      sendMessage({
        id: Date.now() + 1,
        user: rule.botName || "Bot",
        text: rule.response,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isBot: true,
        reactions: {},
      });
    }
  });
}
