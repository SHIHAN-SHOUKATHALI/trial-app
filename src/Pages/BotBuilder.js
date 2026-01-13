import { useState } from "react";
import { botRules } from "./BotRules";

export default function BotBuilder({ channels }) {
  const [trigger, setTrigger] = useState("");
  const [response, setResponse] = useState("");
  const [channelId, setChannelId] = useState("");
  const [botName, setBotName] = useState("HelperBot");

  // ✅ Function to create a bot rule
  const createRule = () => {
    console.log("Button clicked!");
    console.log({ trigger, response, channelId, botName });

    if (!trigger || !response || !channelId) {
      alert("Please fill all fields!");
      return;
    }

    botRules.push({
      id: Date.now(),
      trigger,
      response,
      channelId: Number(channelId),
      botName,
    });

    console.log("Rule created:", botRules);
    alert("🤖 Bot rule created!");

    setTrigger("");
    setResponse("");
    setChannelId("");
    setBotName("HelperBot");
  };

  return (
    <div className="p-4 text-white max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">🤖 Bot Builder</h2>

      <input
        placeholder="Trigger (e.g. !help)"
        value={trigger}
        onChange={(e) => setTrigger(e.target.value)}
        className="w-full p-2 mb-2 bg-[#40444b] rounded"
      />

      <textarea
        placeholder="Bot reply message (e.g. Hello! I am your bot 🤖)"
        value={response}
        onChange={(e) => setResponse(e.target.value)}
        className="w-full p-2 mb-2 bg-[#40444b] rounded"
      />

      <input
        placeholder="Bot Name (e.g. HelperBot)"
        value={botName}
        onChange={(e) => setBotName(e.target.value)}
        className="w-full p-2 mb-2 bg-[#40444b] rounded"
      />

      <select
        value={channelId}
        onChange={(e) => setChannelId(e.target.value)}
        className="w-full p-2 mb-2 bg-[#40444b] rounded"
      >
        <option value="">Select Channel</option>
        {channels.map((c) => (
          <option key={c.id} value={c.id}>
            #{c.name}
          </option>
        ))}
      </select>

      <button
        onClick={createRule} // ✅ Just call the function
        className="w-full bg-indigo-600 hover:bg-indigo-700 py-2 rounded"
      >
        Create Bot Rule
      </button>
    </div>
  );
}
