import { Mic, MicOff, Headphones, PhoneOff } from "lucide-react";

export default function VoicePanel({
  channel,
  users,
  muted,
  deafened,
  setMuted,
  setDeafened,
  leaveVoice,
}) {
  if (!channel) return null;

  return (
    <div className="bg-[#232428] border-t border-black/20 p-3">
      <div className="text-sm text-green-400 font-semibold mb-2">
        Voice Connected
      </div>

      <div className="text-xs text-gray-400 mb-2">
        🔊 {channel.name}
      </div>

      {/* USERS */}
      <div className="space-y-1 mb-3">
        {users.map((u) => (
          <div key={u.id} className="flex items-center gap-2 text-sm">
            <span className="text-white">{u.name}</span>
            {u.muted && <MicOff size={14} className="text-red-400" />}
          </div>
        ))}
      </div>

      {/* CONTROLS */}
      <div className="flex gap-3">
        <button
          onClick={() => setMuted((p) => !p)}
          className={`p-2 rounded ${
            muted ? "bg-red-500" : "bg-[#40444b]"
          }`}
        >
          {muted ? <MicOff /> : <Mic />}
        </button>

        <button
          onClick={() => setDeafened((p) => !p)}
          className={`p-2 rounded ${
            deafened ? "bg-red-500" : "bg-[#40444b]"
          }`}
        >
          <Headphones />
        </button>

        <button
          onClick={leaveVoice}
          className="p-2 rounded bg-red-600"
        >
          <PhoneOff />
        </button>
      </div>
    </div>
  );
}
