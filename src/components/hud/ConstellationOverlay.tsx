import { useUniverseStore, SystemData, PlanetData, MoonData, SatelliteData } from "@/store/useUniverseStore";
import { X, Sparkles, Navigation, CheckCircle } from "lucide-react";

export function ConstellationOverlay({ onClose }: { onClose: () => void }) {
  const { systems, zoomToSystem, zoomToPlanet, zoomToMoon, zoomToSatellite, addChatMessage, setAiLoading } = useUniverseStore();

  // Find all satellites that have user predictions
  const userPredictions: {
    system: SystemData;
    planet: PlanetData;
    moon: MoonData;
    satellite: SatelliteData;
  }[] = [];

  systems.forEach((sys) => {
    sys.planets.forEach((pl) => {
      pl.moons.forEach((mn) => {
        mn.satellites.forEach((sat) => {
          if (sat.userPrediction) {
            userPredictions.push({
              system: sys,
              planet: pl,
              moon: mn,
              satellite: sat
            });
          }
        });
      });
    });
  });

  const handleInspectProphecy = (pred: typeof userPredictions[0]) => {
    // 1. Close overlay
    onClose();

    // 2. Perform sequential zoom down to the satellite to trigger smooth camera glide
    zoomToSystem(pred.system.id);
    
    setTimeout(() => {
      zoomToPlanet(pred.planet.id);
      
      setTimeout(() => {
        zoomToMoon(pred.moon.id);
        
        setTimeout(() => {
          zoomToSatellite(pred.satellite.id);
          
          // 3. Trigger AI agent message explaining the prophecy
          setAiLoading(true);
          setTimeout(() => {
            const aiExplanation = `Scanning celestial coordinates for '${pred.satellite.name}' prediction slip. Staked ${pred.satellite.userAmount} BENTO tokens on ${pred.satellite.userPrediction}. Currently active. Recommended hedges: None. Match telemetry is looking favorable. Stay locked on this satellite for live resolution updates.`;
            addChatMessage("model", aiExplanation);
            setAiLoading(false);
          }, 1000);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  return (
    <div className="absolute inset-y-24 left-6 z-20 pointer-events-auto w-80 glass-hud rounded-2xl border border-purple-500/20 p-5 shadow-2xl flex flex-col justify-between text-slate-100 animate-float">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
          <div>
            <h2 className="text-sm font-sans font-extrabold text-white tracking-wider uppercase">
              Memory Constellations
            </h2>
            <p className="text-[8px] font-mono text-slate-500">Your historical prophecies</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main List */}
      <div className="flex-1 overflow-y-auto my-4 pr-1 hud-scrollbar flex flex-col gap-3">
        {userPredictions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <div className="text-3xl text-purple-600 mb-2">✨</div>
            <p className="text-[10px] font-mono text-slate-500 leading-normal">
              Your star map is currently dark. Place predictions on active satellites to map them into your constellation.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="text-[7px] font-mono text-slate-500 uppercase tracking-widest font-bold mb-1">
              Active Constellation Nodes: {userPredictions.length} Stars
            </div>
            
            {userPredictions.map((pred) => (
              <div
                key={pred.satellite.id}
                className="bg-slate-950/40 border border-purple-500/10 rounded-xl p-3 flex flex-col gap-2 font-mono"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-[9px] font-sans font-extrabold text-slate-100 truncate max-w-[170px]">
                      {pred.satellite.name}
                    </div>
                    <div className="text-[7px] text-slate-500">
                      {pred.system.name.toUpperCase()} &bull; {pred.moon.name}
                    </div>
                  </div>
                  <span className="text-[7px] px-1.5 py-0.5 rounded bg-purple-950/40 border border-purple-500/30 text-purple-300">
                    {pred.satellite.status}
                  </span>
                </div>
                
                <div className="flex justify-between items-center text-[9px] border-t border-white/5 pt-2">
                  <div>
                    <span className="text-slate-500">STAKED: </span>
                    <span className="text-white font-bold">{pred.satellite.userAmount} BENTO</span>
                  </div>
                  <div>
                    <span className="text-slate-500">SIDE: </span>
                    <span className={pred.satellite.userPrediction === "YES" ? "text-cyan-400 font-bold" : "text-pink-400 font-bold"}>
                      {pred.satellite.userPrediction}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleInspectProphecy(pred)}
                  className="w-full py-1.5 mt-1 rounded bg-purple-500/10 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-[8px] font-bold tracking-wider uppercase flex items-center justify-center gap-1 cursor-pointer transition-all hover:text-white"
                >
                  <Navigation className="w-2.5 h-2.5" /> Navigate & Scan
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Readout */}
      <div className="text-[8px] font-mono text-slate-500 text-center leading-normal border-t border-white/5 pt-2">
        <CheckCircle className="w-3.5 h-3.5 text-purple-500 mx-auto mb-1 animate-pulse" />
        Predicting links on-chain creates immutable stars. Hover on stars in Observatory mode to inspection logs.
      </div>

    </div>
  );
}
export default ConstellationOverlay;
