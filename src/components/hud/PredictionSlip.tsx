import { useState, useEffect } from "react";
import { useUniverseStore } from "@/store/useUniverseStore";
import { TrendingUp, Award, DollarSign, X, Cpu, Droplet, ArrowRightLeft } from "lucide-react";

export function PredictionSlip() {
  const {
    activeSystem,
    activePlanet,
    activeMoon,
    activeSatellite,
    walletBalance,
    isConnected,
    connectWallet,
    placePrediction,
    mintTestnetCredits,
    jwtToken,
    zoomOut
  } = useUniverseStore();

  const sat = activeSatellite;

  const [choice, setChoice] = useState<"YES" | "NO">("YES");
  const [stake, setStake] = useState<string>("10");
  const [transmitting, setTransmitting] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [providerMode, setProviderMode] = useState<"BENTO" | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  
  // AI Insights State
  const [insights, setInsights] = useState<{
    summary: string;
    reasoning: string;
    confidence: number;
    liquidity: string;
    movement: string;
  } | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [minting, setMinting] = useState(false);

  // Fetch AI Telemetry Insights whenever the selected Satellite changes
  useEffect(() => {
    if (!sat) return;
    
    // Clear and set loading status inside a microtask to avoid synchronous cascading renders
    Promise.resolve().then(() => {
      setInsights(null);
      setInsightsLoading(true);
    });

    let active = true;
    const fetchInsights = async () => {
      try {
        const response = await fetch("/api/bento/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ market: sat })
        });
        if (response.ok && active) {
          const data = await response.json();
          setInsights(data);
        }
      } catch (error) {
        console.error("Failed to load AI insights:", error);
      } finally {
        if (active) {
          setInsightsLoading(false);
        }
      }
    };

    void fetchInsights();
    return () => {
      active = false;
    };
  }, [sat]);

  if (!activeSystem || !activePlanet || !activeMoon || !sat) return null;

  const currentOdds = choice === "YES" ? sat.oddsYes : sat.oddsNo;
  const stakeNum = parseFloat(stake) || 0;
  const potentialPayout = (stakeNum * currentOdds).toFixed(2);

  const handleTransmit = async () => {
    if (!isConnected) {
      connectWallet();
      return;
    }
    
    if (stakeNum <= 0 || stakeNum > walletBalance) return;

    setTransmitting(true);
    setTxHash(null);
    setProviderMode(null);
    setSubmissionError(null);

    try {
      const response = await fetch("/api/predictions", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(jwtToken ? { "Authorization": `Bearer ${jwtToken}` } : {})
        },
        body: JSON.stringify({
          duelId: sat.id,
          choice,
          amount: stakeNum,
          collateralMode: sat.collateralMode || "credits",
          options: ["YES", "NO"],
          duelType: "PREDICTION"
        })
      });

      if (!response.ok) {
        throw new Error("Prediction contract rejected");
      }

      const result = await response.json();
      await placePrediction(stakeNum, choice);
      setTxHash(result.txHash || null);
      setProviderMode(result.provider || "BENTO");
    } catch (e: unknown) {
      console.error("Prediction submission failed:", e);
      setSubmissionError(e instanceof Error ? e.message : "Bento rejected the prediction.");
    } finally {
      setTransmitting(false);
    }
  };

  const handleRequestCredits = async () => {
    setMinting(true);
    try {
      await mintTestnetCredits();
    } catch {
      console.error("Failed to request faucet");
    } finally {
      setMinting(false);
    }
  };

  const totalPool = sat.poolYes + sat.poolNo;
  const yesPercent = totalPool > 0 ? Math.round((sat.poolYes / totalPool) * 100) : 50;
  const noPercent = 100 - yesPercent;

  return (
    <div className="absolute right-6 top-28 z-20 pointer-events-auto w-96 glass-hud rounded-2xl border border-cyan-500/20 p-5 shadow-2xl flex flex-col gap-4 text-slate-100 max-h-[82vh] overflow-y-auto hud-scrollbar animate-float">
      
      {/* Header */}
      <div className="flex justify-between items-start border-b border-white/10 pb-3">
        <div>
          <span className="px-2 py-0.5 text-[8px] font-mono rounded bg-cyan-950 border border-cyan-500/30 text-cyan-400 uppercase tracking-wider">
            Bento SDK Prediction Terminal
          </span>
          <h2 className="text-base font-sans font-extrabold mt-1 text-white tracking-wide leading-tight">
            {sat.name}
          </h2>
          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[8px] font-mono uppercase tracking-[0.2em] text-slate-300">
            <span className={`h-1.5 w-1.5 rounded-full ${providerMode === "BENTO" || isConnected ? "bg-emerald-400" : "bg-slate-500"}`}></span>
            {providerMode === "BENTO" ? "BENTO CONTRACT" : "BENTO NODE READY"}
          </div>
          <p className="text-[9px] text-slate-400 font-mono mt-1">
            {activePlanet.name} &bull; {activeMoon.name}
          </p>
        </div>
        <button
          onClick={() => zoomOut()}
          className="text-slate-400 hover:text-white transition-colors cursor-pointer p-0.5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Pools Breakdown */}
      <div className="flex flex-col gap-1.5 bg-slate-950/40 p-3 rounded-xl border border-white/5 font-mono text-xs">
        <div className="flex justify-between text-[10px] text-slate-500">
          <span>YES POOL ({yesPercent}%)</span>
          <span>NO POOL ({noPercent}%)</span>
        </div>
        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden flex">
          <div className="h-full bg-cyan-500 transition-all duration-500" style={{ width: `${yesPercent}%` }}></div>
          <div className="h-full bg-pink-500 transition-all duration-500" style={{ width: `${noPercent}%` }}></div>
        </div>
        <div className="flex justify-between text-[11px] text-slate-300 font-bold mt-1">
          <span>{Math.floor(sat.poolYes).toLocaleString()} Credits</span>
          <span>{Math.floor(sat.poolNo).toLocaleString()} Credits</span>
        </div>
      </div>

      {/* Active User Position */}
      {sat.userPrediction && (
        <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3 flex justify-between items-center text-xs">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="font-bold text-emerald-400 uppercase">Active Position Staked</div>
              <div className="text-[10px] text-slate-400 font-mono">Option: {sat.userPrediction}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono font-bold text-white">{sat.userAmount} Credits</div>
            <div className="text-[9px] text-slate-400 font-mono">Potential return: {((sat.userAmount || 0) * (sat.userPrediction === "YES" ? sat.oddsYes : sat.oddsNo)).toFixed(2)} Credits</div>
          </div>
        </div>
      )}

      {/* YES / NO Selector */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => { setChoice("YES"); setTxHash(null); }}
          className={`py-3 rounded-xl font-bold font-mono text-xs cursor-pointer border transition-all ${
            choice === "YES"
              ? "bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
              : "bg-slate-950/30 border-white/5 text-slate-400 hover:border-slate-500/30"
          }`}
        >
          YES ({sat.oddsYes}x)
        </button>
        <button
          onClick={() => { setChoice("NO"); setTxHash(null); }}
          className={`py-3 rounded-xl font-bold font-mono text-xs cursor-pointer border transition-all ${
            choice === "NO"
              ? "bg-pink-500/10 border-pink-400 text-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.15)]"
              : "bg-slate-950/30 border-white/5 text-slate-400 hover:border-slate-500/30"
          }`}
        >
          NO ({sat.oddsNo}x)
        </button>
      </div>

      {/* Stake Input */}
      <div className="flex flex-col gap-1.5">
        <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider flex justify-between">
          <span>Prediction Stake (Credits)</span>
          <span>Avail: {walletBalance} Credits</span>
        </div>
        <div className="relative">
          <input
            type="number"
            value={stake}
            disabled={transmitting}
            onChange={(e) => { setStake(e.target.value); setTxHash(null); }}
            className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono text-white focus:outline-none focus:border-cyan-500/50"
            placeholder="0.00"
          />
          <span className="absolute right-4 top-3.5 text-xs font-mono text-slate-500">CREDITS</span>
        </div>
      </div>

      {/* Auto-Mint Credits Faucet (Visible if balance is low or zero) */}
      {isConnected && walletBalance <= 50 && (
        <div className="bg-amber-950/20 border border-amber-500/20 rounded-xl p-3 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs font-mono text-amber-400">
            <span className="flex items-center gap-1.5">
              <Droplet className="w-3.5 h-3.5 text-amber-400" />
              LOW CREDITS CRITICAL
            </span>
            <span>{walletBalance} left</span>
          </div>
          <button
            onClick={handleRequestCredits}
            disabled={minting}
            className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-[10px] uppercase tracking-wider cursor-pointer transition-all"
          >
            {minting ? "MINTING 1000 CREDITS ON-CHAIN..." : "REQUEST FAUCET CREDITS"}
          </button>
        </div>
      )}

      {/* Potential Payout */}
      <div className="bg-slate-950/40 p-3 rounded-xl border border-white/5 flex justify-between items-center text-xs font-mono">
        <span className="text-slate-400 flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5 text-cyan-500" />
          ESTIMATED PAYOUT:
        </span>
        <span className="text-emerald-400 font-bold flex items-center">
          <DollarSign className="w-3 h-3" />
          {potentialPayout} Credits
        </span>
      </div>

      {/* Action Button */}
      <button
        onClick={handleTransmit}
        disabled={transmitting || (isConnected && (stakeNum <= 0 || stakeNum > walletBalance))}
        className={`w-full py-3.5 rounded-xl font-bold font-mono text-xs cursor-pointer transition-all border shadow-lg ${
          transmitting
            ? "bg-slate-900 border-white/5 text-slate-500 cursor-wait"
            : !isConnected
            ? "bg-cyan-500 border-cyan-400 text-slate-950 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:scale-[1.02]"
            : stakeNum > walletBalance
            ? "bg-rose-950/20 border-rose-500/20 text-rose-400 cursor-not-allowed"
            : "bg-emerald-500 border-emerald-400 text-slate-950 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.02]"
        }`}
      >
        {transmitting ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-3.5 h-3.5 border-2 border-slate-500 border-t-white rounded-full animate-spin"></span>
            SIGNING CONTRACT SHARES...
          </span>
        ) : !isConnected ? (
          "CONNECT WALLET TO TRANSMIT"
        ) : stakeNum > walletBalance ? (
          "INSUFFICIENT BALANCE"
        ) : (
          "TRANSMIT PREDICTION"
        )}
      </button>

      {/* AI Telemetry Insights Panel */}
      <div className="border-t border-white/10 pt-3 mt-1 flex flex-col gap-2">
        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-cyan-400 tracking-wider">
          <Cpu className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
          <span>AI Oracle Telemetry</span>
        </div>
        
        {insightsLoading ? (
          <div className="flex flex-col gap-1.5 p-3 bg-slate-950/30 rounded-xl border border-white/5 text-slate-500 text-[10px] font-mono animate-pulse">
            <div className="h-2 w-3/4 bg-slate-800 rounded"></div>
            <div className="h-2 w-5/6 bg-slate-800 rounded"></div>
            <div className="h-2 w-1/2 bg-slate-800 rounded"></div>
            <span className="mt-1">Synchronizing prediction oracle...</span>
          </div>
        ) : insights ? (
          <div className="flex flex-col gap-2 p-3 bg-slate-950/30 rounded-xl border border-white/5 text-[10px] font-mono leading-relaxed">
            <div>
              <span className="text-slate-400 uppercase font-bold">Prognosis: </span>
              <span className="text-slate-200">{insights.summary}</span>
            </div>
            
            <div>
              <span className="text-slate-400 uppercase font-bold">Analysis: </span>
              <span className="text-slate-300">{insights.reasoning}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1 pt-2 border-t border-white/5">
              <div>
                <span className="text-slate-500 block text-[8px] uppercase">Confidence</span>
                <span className="text-cyan-400 font-bold text-xs">{insights.confidence}% YES</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[8px] uppercase">Trend</span>
                <span className="text-emerald-400 font-bold text-xs">{insights.movement}</span>
              </div>
            </div>

            <div className="mt-1 pt-1.5 border-t border-white/5 text-[9px] text-cyan-500/70 italic flex items-center gap-1">
              <ArrowRightLeft className="w-3 h-3" />
              {insights.liquidity}
            </div>
          </div>
        ) : (
          <div className="p-3 bg-slate-950/30 rounded-xl border border-white/5 text-[10px] font-mono text-slate-500 text-center">
            No telemetry stream loaded. Focus a market node.
          </div>
        )}
      </div>

      {txHash && (
        <div className="text-[9px] text-center font-mono text-emerald-400 bg-emerald-950/15 border border-emerald-500/20 rounded-lg p-2.5 break-all">
          <div className="font-bold mb-0.5">TRANSACTION BROADCASTED</div>
          Tx: <span className="text-slate-200">{txHash}</span>
        </div>
      )}

      {submissionError && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-2.5 text-center font-mono text-[9px] text-rose-300">
          {submissionError}
        </div>
      )}

    </div>
  );
}

export default PredictionSlip;
