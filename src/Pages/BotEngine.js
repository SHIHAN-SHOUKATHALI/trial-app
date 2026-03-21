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
      (rule.channelId === channel._id || rule.channelId === channel.id)
    ) {
      setTimeout(() => {
        sendMessage(rule.response);
      }, 500);
    }
  });
}
