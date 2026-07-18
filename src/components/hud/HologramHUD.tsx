import { useEffect, useState } from "react";
import { useUniverseStore, NavTier } from "@/store/useUniverseStore";
import { ArrowLeft, Wallet, Shield, MapPin, Compass } from "lucide-react";

export function HologramHUD({
  onOpenColonies,
  onOpenConstellation
}: {
  onOpenColonies: () => void;
  onOpenConstellation: () => void;
}) {
  const {
    tier,
    activeSystem,
    activePlanet,
    activeMoon,
    activeSatellite,
    walletAddress,
    walletBalance,
    isConnected,
    connectWallet,
    disconnectWallet,
    zoomOut,
    resetNavigation,
    zoomToSystem,
    zoomToPlanet,
    zoomToMoon,
    systems
  } = useUniverseStore();

  const [coords, setCoords] = useState({ x: 0, y: 0, z: 0 });
  const [blockHeight, setBlockHeight] = useState(19821420);

  // Simulate updating telemetry and blockchain block height
  useEffect(() => {
    const interval = setInterval(() => {
      setCoords({
        x: Number((Math.random() * 2 - 1).toFixed(3)),
        y: Number((Math.random() * 2 - 1).toFixed(3)),
        z: Number((Math.random() * 2 - 1).toFixed(3))
      });
      setBlockHeight((h) => h + (Math.random() > 0.7 ? 1 : 0));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleWalletClick = () => {
    if (isConnected) {
      disconnectWallet();
    } else {
      connectWallet();
    }
  };

  const getTierColor = (t: NavTier) => {
    switch (t) {
      case "UNIVERSE": return "text-slate-400";
      case "SYSTEM": return "text-amber-400 text-glow-cyan";
      case "PLANET": return "text-emerald-400 text-glow-cyan";
      case "MOON": return "text-fuchsia-400 text-glow-cyan";
      case "SATELLITE": return "text-cyan-400 text-glow-cyan";
    }
  };

  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : "";

  return (
    <div className="absolute inset-0 z-10 pointer-events-none select-none flex flex-col justify-between p-6 font-sans">
      
      {/* Top Banner: Navigation Breadcrumbs & Wallet Connect */}
      <div className="w-full flex justify-between items-start pointer-events-auto">
        {/* Left Side: Breadcrumb Navigator */}
        <div className="glass-hud p-4 rounded-xl border border-white/10 flex flex-col gap-1 max-w-[70%]">
          <div className="flex items-center gap-2 text-[10px] uppercase font-mono tracking-widest text-slate-500">
            <Compass className="w-3.5 h-3.5 text-cyan-500 animate-spin" style={{ animationDuration: '6s' }} />
            Spatial OS Navigator
          </div>
          <div className="flex items-center gap-1.5 flex-wrap text-sm font-mono mt-1">
            <span
              onClick={() => { if (tier !== "UNIVERSE") { resetNavigation(); } }}
              className={`cursor-pointer hover:text-white transition-colors ${tier === "UNIVERSE" ? "text-cyan-400 font-bold" : "text-slate-400"}`}
            >
              UNIVERSE
            </span>
            
            {activeSystem && (
              <>
                <span className="text-slate-600">/</span>
                <span
                  onClick={() => zoomToSystem(activeSystem.id)}
                  className={`cursor-pointer hover:text-white transition-colors ${tier === "SYSTEM" ? "text-amber-400 font-bold" : "text-slate-400"}`}
                >
                  {activeSystem.name.toUpperCase()}
                </span>
              </>
            )}

            {activePlanet && (
              <>
                <span className="text-slate-600">/</span>
                <span
                  onClick={() => zoomToPlanet(activePlanet.id)}
                  className={`cursor-pointer hover:text-white transition-colors ${tier === "PLANET" ? "text-emerald-400 font-bold" : "text-slate-400"}`}
                >
                  {activePlanet.name.toUpperCase()}
                </span>
              </>
            )}

            {activeMoon && (
              <>
                <span className="text-slate-600">/</span>
                <span
                  onClick={() => zoomToMoon(activeMoon.id)}
                  className={`cursor-pointer hover:text-white transition-colors ${tier === "MOON" ? "text-fuchsia-400 font-bold" : "text-slate-400"}`}
                >
                  {activeMoon.name.toUpperCase()}
                </span>
              </>
            )}

            {activeSatellite && (
              <>
                <span className="text-slate-600">/</span>
                <span className={`text-cyan-400 font-bold max-w-[200px] truncate`}>
                  {activeSatellite.name.toUpperCase()}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right Side: Wallet Connector & Controls */}
        <div className="flex gap-3">
          <button
            onClick={onOpenColonies}
            className="glass-hud px-4 py-2 rounded-xl text-xs font-mono text-cyan-400 border border-cyan-500/20 hover:bg-cyan-950/20 transition-all flex items-center gap-2 cursor-pointer shadow-lg"
          >
            🏰 COLONIES
          </button>
          
          <button
            onClick={onOpenConstellation}
            className="glass-hud px-4 py-2 rounded-xl text-xs font-mono text-purple-400 border border-purple-500/20 hover:bg-purple-950/20 transition-all flex items-center gap-2 cursor-pointer shadow-lg"
          >
            ✨ OBSERVATORY
          </button>

          <button
            onClick={handleWalletClick}
            className={`glass-hud px-4 py-2 rounded-xl text-xs font-mono border transition-all flex items-center gap-2 cursor-pointer shadow-lg ${
              isConnected
                ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-950/10"
                : "border-cyan-500/30 text-cyan-400 hover:bg-cyan-950/10"
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            {isConnected ? `${shortAddress} (${walletBalance} Credits)` : "CONNECT WALLET"}
          </button>
        </div>
      </div>

      {/* Bottom Telemetry HUD */}
      <div className="w-full flex justify-between items-end">
        {/* Left Side Telemetry Console */}
        <div className="glass-hud p-4 rounded-xl border border-white/5 font-mono text-[9px] text-slate-400 flex flex-col gap-1 w-64 pointer-events-auto">
          <div className="flex justify-between border-b border-white/5 pb-1 mb-1">
            <span className="text-slate-500 font-bold">SYSTEM STATS</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span> ONLINE
            </span>
          </div>
          <div className="flex justify-between">
            <span>COSMOS TIER:</span>
            <span className={`font-bold ${getTierColor(tier)}`}>{tier}</span>
          </div>
          <div className="flex justify-between">
            <span>TECTONIC VECTOR:</span>
            <span>[{coords.x}, {coords.y}, {coords.z}]</span>
          </div>
          <div className="flex justify-between">
            <span>BENTO BLOCKHEIGHT:</span>
            <span className="text-cyan-400 font-bold">{blockHeight}</span>
          </div>
          <div className="flex justify-between">
            <span>PROTOCOL INTEGRATION:</span>
            <span className="text-emerald-400 flex items-center gap-0.5">
              <Shield className="w-2.5 h-2.5" /> BENTO_SDK_v0.7.0
            </span>
          </div>
        </div>

        {/* Center Back Navigation Trigger */}
        {tier !== "UNIVERSE" && (
          <div className="pb-4 pointer-events-auto">
            <button
              onClick={zoomOut}
              className="glass-hud px-6 py-3 rounded-2xl text-xs font-mono font-bold text-slate-300 border border-white/10 hover:border-cyan-500/50 hover:text-cyan-400 hover:shadow-cyan-500/10 hover:shadow-2xl transition-all flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> [ ORBIT OUT ]
            </button>
          </div>
        )}

        {/* Right Side: Map indicators */}
        <div className="glass-hud p-4 rounded-xl border border-white/5 font-mono text-[9px] text-slate-400 flex flex-col gap-0.5 pointer-events-auto text-right max-h-[140px] overflow-y-auto hud-scrollbar max-w-[240px]">
          <div className="flex items-center gap-1 justify-end text-cyan-400 border-b border-white/5 pb-1 mb-1 font-bold">
            <MapPin className="w-3 h-3" /> COORDINATE SECTORS
          </div>
          {systems.map((sys) => (
            <div key={sys.id} className="truncate">
              {sys.name.toUpperCase()}: [{sys.position.join(", ")}]
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default HologramHUD;
