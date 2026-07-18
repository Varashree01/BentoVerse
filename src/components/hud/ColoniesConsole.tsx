import { useState } from "react";
import { useUniverseStore } from "@/store/useUniverseStore";
import { X, Send, Plus, Users, Globe, Trophy } from "lucide-react";

export function ColoniesConsole({ onClose }: { onClose: () => void }) {
  const { colonies, addColony, sendColonyMessage, isConnected, walletAddress } = useUniverseStore();
  const [activeColIndex, setActiveColIndex] = useState(0);
  const [newColonyName, setNewColonyName] = useState("");
  const [newColonySeed, setNewColonySeed] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const activeColony = colonies[activeColIndex];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColonyName.trim()) return;
    addColony(newColonyName, newColonySeed || "default-seed-" + Math.random());
    setNewColonyName("");
    setNewColonySeed("");
    setShowCreate(false);
    setActiveColIndex(colonies.length); // switch to new colony
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeColony) return;
    const sender = isConnected ? walletAddress?.substring(0, 8) || "You" : "Guest";
    sendColonyMessage(activeColony.id, sender, chatInput.trim());
    setChatInput("");
  };

  // Mock Colony Leaderboard Ratings
  const leaderboard = [
    { rank: 1, name: "Satoshi", score: 1850 },
    { rank: 2, name: "Vitalik", score: 1420 },
    { rank: 3, name: "GigaChad", score: 1100 },
    { rank: 4, name: "You", score: 1000 },
    { rank: 5, name: "Elon", score: 720 }
  ];

  return (
    <div className="absolute inset-y-24 right-6 z-20 pointer-events-auto w-[420px] glass-hud rounded-2xl border border-cyan-500/20 p-5 shadow-2xl flex flex-col justify-between text-slate-100 animate-float">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-cyan-400 animate-pulse" />
          <div>
            <h2 className="text-sm font-sans font-extrabold text-white tracking-wider uppercase">
              Colonies Core Control
            </h2>
            <p className="text-[8px] font-mono text-slate-500">Shared multiplayer planets</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 grid grid-cols-3 gap-3 my-4 overflow-hidden">
        
        {/* Left Side: Colonies List */}
        <div className="col-span-1 border-r border-white/5 pr-2 flex flex-col gap-1.5 overflow-y-auto hud-scrollbar">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[7px] font-mono text-slate-500 uppercase tracking-widest font-bold">Colonies</span>
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="p-1 rounded bg-white/5 hover:bg-cyan-500/20 text-cyan-400 transition-all cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          
          {colonies.map((col, idx) => (
            <button
              key={col.id}
              onClick={() => { setActiveColIndex(idx); setShowCreate(false); }}
              className={`w-full text-left p-2 rounded-lg border text-[10px] font-mono transition-all flex flex-col gap-1 cursor-pointer truncate ${
                idx === activeColIndex && !showCreate
                  ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                  : "bg-slate-950/20 border-white/5 text-slate-400 hover:border-white/10"
              }`}
            >
              <span className="font-bold block truncate">{col.name}</span>
              <span className="text-[7px] text-slate-500 flex items-center gap-1">
                <Users className="w-2.5 h-2.5" /> {col.members} pilots
              </span>
            </button>
          ))}
        </div>

        {/* Right Side: Details View (Create or Chat) */}
        <div className="col-span-2 flex flex-col overflow-hidden">
          {showCreate ? (
            /* Create Colony Form */
            <form onSubmit={handleCreate} className="flex flex-col gap-3 h-full justify-center">
              <h3 className="text-xs font-mono font-bold text-white uppercase">Forge New Planet</h3>
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-mono text-slate-500 uppercase">Colony Name</label>
                <input
                  type="text"
                  required
                  value={newColonyName}
                  onChange={(e) => setNewColonyName(e.target.value)}
                  placeholder="e.g. Apex Predictors"
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px] font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-mono text-slate-500 uppercase">Planet Seed (3D Texture)</label>
                <input
                  type="text"
                  value={newColonySeed}
                  onChange={(e) => setNewColonySeed(e.target.value)}
                  placeholder="e.g. volcanic-core"
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px] font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold font-mono text-[9px] cursor-pointer shadow-lg"
              >
                PRODUCE PLANETARY CORE
              </button>
            </form>
          ) : activeColony ? (
            /* Colony Dashboard (Leaderboard & Chat Tabs) */
            <div className="flex-1 flex flex-col overflow-hidden justify-between">
              
              {/* Leaderboard Ring Display */}
              <div className="border-b border-white/5 pb-2 mb-2">
                <div className="flex items-center gap-1.5 text-[8px] font-mono text-amber-400 uppercase font-bold tracking-widest">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  Colony Leaderboard Ring
                </div>
                <div className="grid grid-cols-5 gap-1 mt-1 font-mono text-[8px] text-slate-400 bg-slate-950/40 p-1.5 rounded-lg border border-white/5">
                  {leaderboard.slice(0, 3).map((lead) => (
                    <div key={lead.rank} className="col-span-5 flex justify-between">
                      <span>#{lead.rank} {lead.name}</span>
                      <span className="text-cyan-400 font-bold">{lead.score} BENTO</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat Feed */}
              <div className="flex-1 overflow-y-auto pr-1 hud-scrollbar flex flex-col gap-2">
                {activeColony.chats.length === 0 ? (
                  <div className="text-center py-4 text-[9px] font-mono text-slate-600">
                    No signals intercepted. Transmit a chat to start discussing.
                  </div>
                ) : (
                  activeColony.chats.map((chat, i) => (
                    <div key={i} className="text-[9px] font-mono flex flex-col bg-slate-950/20 p-2 rounded border border-white/5">
                      <div className="flex justify-between text-slate-500 text-[7px] mb-0.5 font-bold">
                        <span className="text-cyan-400">{chat.sender}</span>
                        <span>{chat.time}</span>
                      </div>
                      <p className="text-slate-300 font-sans leading-relaxed">{chat.message}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChat} className="flex gap-1.5 mt-2 pt-2 border-t border-white/5">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Broadcast message..."
                  className="flex-1 bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-[9px] font-mono text-white focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="p-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 cursor-pointer disabled:opacity-20 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-[10px] font-mono text-slate-600 text-center">
              No colonies online. Create a planet.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
export default ColoniesConsole;
