import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send } from "lucide-react";

const BOT_NAME = "Helper Bot 🤖";

const rules = [
  {
    keywords: ["hi", "hello", "hey"],
    reply: "Hello 👋 How can I help you today?",
  },
  {
    keywords: ["help"],
    reply:
      "I can help with:\n• Commands\n• Uploading files\n• Editing messages\n• App usage",
  },
  {
    keywords: ["upload", "file", "photo", "video"],
    reply:
      "📎 You can upload images, videos, and files up to **50MB** using the attachment icon.",
  },
  {
    keywords: ["edit"],
    reply:
      "✏️ Hover on your message → click Edit → modify and save.",
  },
  {
    keywords: ["delete"],
    reply:
      "🗑️ Hover on your message → click Delete to remove it.",
  },
  {
    keywords: ["who are you"],
    reply:
      "I'm a frontend smart bot built into this Discord Clone 🚀",
  },
];

function getBotReply(message) {
  const text = message.toLowerCase();

  for (let rule of rules) {
    if (rule.keywords.some((k) => text.includes(k))) {
      return rule.reply;
    }
  }

  return "🤔 Sorry, I didn’t understand that. Try typing **help**.";
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I'm your assistant 🤖 Type **help** to get started.",
    },
  ]);
  const [input, setInput] = useState("");

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMsg = { sender: "user", text: input };
    const botMsg = { sender: "bot", text: getBotReply(input) };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  return (
    <>
      {/* FLOATING ICON */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-indigo-600 
          hover:bg-indigo-500 flex items-center justify-center shadow-lg z-50"
        >
          <MessageCircle className="text-white" />
        </button>
      )}

      {/* CHAT WINDOW */}
      {open && (
        <div
          className="fixed bottom-6 right-6 w-80 h-96 bg-[#2f3136] 
          rounded-xl shadow-2xl flex flex-col z-50"
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-2 bg-[#202225] rounded-t-xl">
            <span className="text-white font-semibold">{BOT_NAME}</span>
            <button onClick={() => setOpen(false)}>
              <X className="text-gray-400 hover:text-white" size={18} />
            </button>
          </div>

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-sm">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`max-w-[85%] px-3 py-2 rounded-lg ${
                  msg.sender === "user"
                    ? "ml-auto bg-indigo-600 text-white"
                    : "bg-[#40444b] text-gray-200"
                }`}
              >
                {msg.text}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* INPUT */}
          <div className="p-2 border-t border-[#40444b] flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask me something..."
              className="flex-1 bg-[#40444b] text-white px-3 py-2 rounded-lg outline-none text-sm"
            />
            <button
              onClick={sendMessage}
              className="bg-indigo-600 hover:bg-indigo-500 p-2 rounded-lg"
            >
              <Send size={16} className="text-white" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
