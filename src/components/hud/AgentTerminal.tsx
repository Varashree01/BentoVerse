import { useState, useRef, useEffect } from "react";
import { useUniverseStore } from "@/store/useUniverseStore";
import { MessageSquare, Sparkles, Send, Trash2 } from "lucide-react";

export function AgentTerminal() {
  const {
    activeSystem,
    activeMoon,
    activeSatellite,
    chatHistory,
    isAiLoading,
    addChatMessage,
    setAiLoading,
    clearChat
  } = useUniverseStore();

  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isAiLoading]);

  if (!activeSystem) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isAiLoading) return;

    const userMsg = input.trim();
    setInput("");
    
    // Add user message to state
    addChatMessage("user", userMsg);
    setAiLoading(true);

    try {
      const systemTelemetryContext = activeSystem.planets.map(p => ({
        league: p.name,
        matches: p.moons.map(m => ({
          name: m.name,
          markets: m.satellites.map(s => ({
            name: s.name,
            status: s.status,
            yesOdds: s.oddsYes,
            noOdds: s.oddsNo,
            yesPool: s.poolYes,
            noPool: s.poolNo,
            liquidity: s.liquidity
          }))
        }))
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemName: activeSystem.name,
          agentName: activeSystem.agentName,
          activeMoon,
          activeSatellite,
          systemTelemetry: systemTelemetryContext,
          message: userMsg,
          history: chatHistory.slice(-6)
        })
      });

      if (!response.ok) throw new Error("Link failure");
      const data = await response.json();
      
      // Add agent reply to state
      addChatMessage("model", data.content || "Connection lost. Please try again.");
    } catch {
      addChatMessage("model", "Signal interference detected. Unable to reach AI core.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="absolute left-6 top-28 z-20 pointer-events-auto w-80 h-[480px] glass-hud rounded-2xl border border-amber-500/20 p-4 flex flex-col justify-between shadow-2xl text-slate-100 animate-float">
      
      {/* Console Header */}
      <div className="flex justify-between items-center border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <div className="text-xl">{activeSystem.agentAvatar}</div>
          <div>
            <h3 className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
              {activeSystem.agentName}
            </h3>
            <p className="text-[8px] font-mono text-slate-500">System Expert Node</p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="p-1 rounded hover:bg-white/5 text-slate-500 hover:text-rose-400 transition-all cursor-pointer"
          title="Wipe Logs"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto my-3 pr-1 hud-scrollbar flex flex-col gap-2.5">
        {chatHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <MessageSquare className="w-6 h-6 text-slate-600 mb-2" />
            <p className="text-[10px] font-mono text-slate-500">No telemetry logs entered. Query the AI agent on sports data or pool odds.</p>
          </div>
        ) : (
          chatHistory.map((msg, i) => (
            <div
              key={i}
              className={`flex flex-col max-w-[85%] rounded-xl p-2.5 text-[11px] font-sans leading-relaxed ${
                msg.role === "user"
                  ? "bg-cyan-950/20 border border-cyan-500/20 text-cyan-200 self-end rounded-tr-none"
                  : "bg-slate-900/60 border border-white/5 text-slate-300 self-start rounded-tl-none"
              }`}
            >
              <div className="text-[7px] font-mono text-slate-500 mb-0.5 uppercase tracking-widest">
                {msg.role === "user" ? "USER LOG" : activeSystem.agentName.toUpperCase()}
              </div>
              <div className="whitespace-pre-line">{msg.content}</div>
            </div>
          ))
        )}

        {/* Loading Spinner */}
        {isAiLoading && (
          <div className="bg-slate-900/40 border border-white/5 text-slate-400 self-start rounded-xl rounded-tl-none p-2.5 text-[10px] font-mono flex items-center gap-2">
            <span className="w-2.5 h-2.5 border border-slate-500 border-t-white rounded-full animate-spin"></span>
            Syncing agent coordinates...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Tray */}
      <form onSubmit={handleSend} className="relative flex gap-2">
        <input
          type="text"
          value={input}
          disabled={isAiLoading}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Query ${activeSystem.agentName}...`}
          className="flex-1 bg-slate-950/60 border border-white/10 rounded-xl pl-3 pr-9 py-2.5 text-[11px] font-mono text-white focus:outline-none focus:border-amber-500/40"
        />
        <button
          type="submit"
          disabled={isAiLoading || !input.trim()}
          className="absolute right-2 top-2 p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 disabled:opacity-30 disabled:hover:bg-amber-500/10 cursor-pointer transition-all"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
}
export default AgentTerminal;
