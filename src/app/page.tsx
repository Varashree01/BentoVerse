"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";
import { useUniverseStore } from "@/store/useUniverseStore";
import HologramHUD from "@/components/hud/HologramHUD";
import AgentTerminal from "@/components/hud/AgentTerminal";
import PredictionSlip from "@/components/hud/PredictionSlip";
import ColoniesConsole from "@/components/hud/ColoniesConsole";
import ConstellationOverlay from "@/components/hud/ConstellationOverlay";
import { Terminal } from "lucide-react";
import type { BentoDuel } from "@/lib/bentoMapper";
import { DEMO_DUELS } from "@/data/demoDuels";

const SpaceViewport = dynamic(
  () => import("@/components/canvas/SpaceViewport"),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 z-0 flex h-full w-full items-center justify-center bg-[#010103] font-mono text-slate-400">
        <div className="flex flex-col items-center">
          <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-slate-700 border-t-cyan-400"></div>
          Intercepting orbital vectors...
        </div>
      </div>
    ),
  }
);

/**
 * Fetch ALL live Bento duels via the server-side markets API route.
 * The route paginates sdk.public.duels.list() until exhausted.
 */
async function fetchAllDuels(): Promise<BentoDuel[]> {
  try {
    const res = await fetch("/api/bento/markets");
    if (!res.ok) {
      console.warn("BentoVerse: markets API returned", res.status);
      return [];
    }
    const json = await res.json() as { duels?: BentoDuel[] };
    return json.duels ?? [];
  } catch (e) {
    console.error("BentoVerse: failed to fetch initial duels", e);
    return [];
  }
}

export default function Home() {
  const { tier, activeSystem, setDynamicSystems } = useUniverseStore();

  const [loading, setLoading] = useState(true);
  const [isColoniesOpen, setIsColoniesOpen] = useState(false);
  const [isConstellationOpen, setIsConstellationOpen] = useState(false);

  // Splash screen timer
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2200);
    return () => clearTimeout(timer);
  }, []);

  // Initialize wallet and subscribe to live Bento data
  useEffect(() => {
    // 1. Initialize local EOA wallet & authenticate with Bento
    void useUniverseStore.getState().initializeWallet();

    // 2. Initial full fetch — all live duels via paginated SDK calls
    void fetchAllDuels().then((duels) => {
  if (duels.length > 0) {
    console.log(`BentoVerse: Loaded ${duels.length} live duels`);
    setDynamicSystems(duels);
  } else {
    console.warn("Bento API unavailable. Loading demo universe...");
    setDynamicSystems(DEMO_DUELS);
  }
});

    // 3. Realtime updates via official SDK.
    // createBentoSdk exposes sdk.realtime which is already a RealtimeClient instance.
    // RealtimeClientConfig takes only baseUrl (no apiKey field in type).
    const sdk = createBentoSdk({
      baseUrl: "https://internal-server.bento.fun",
      auth: walletAuthProvider(() => ({})),
    });

    const subscription = sdk.realtime.connectMarketList({ reconnect: true });

    subscription.onEvent((event) => {
      if (event.kind === "snapshot") {
        // On realtime snapshot, refresh all duels from the server route
        // This ensures full consistent data without inventing the WS payload format
        void fetchAllDuels().then(duels => {
          if (duels.length > 0) {
            setDynamicSystems(duels);
          }
        });
      }
    });

    // 4. Fallback polling every 60 seconds for environments where WS is unavailable
    const pollInterval = setInterval(() => {
      void fetchAllDuels().then(duels => {
        if (duels.length > 0) {
          setDynamicSystems(duels);
        }
      });
    }, 60_000);

    return () => {
      try {
        subscription.close();
      } catch (e) {
        console.warn("BentoVerse: error closing realtime subscription", e);
      }
      clearInterval(pollInterval);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#010103]">
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#020205] p-6 font-mono text-slate-100">
          <div className="glass-hud flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-cyan-500/25 p-8 shadow-[0_0_50px_rgba(6,182,212,0.15)]">
            <div className="relative">
              <span className="animate-pulse text-4xl">🌌</span>
              <span className="absolute -right-1 -top-1 animate-ping text-xs">
                ✨
              </span>
            </div>

            <div>
              <h1 className="text-glow-cyan text-center text-xl font-extrabold tracking-[0.25em]">
                BENTOVERSE
              </h1>

              <p className="mt-1 text-center text-[9px] uppercase tracking-widest text-cyan-400">
                Spatial OS • Prediction Markets
              </p>
            </div>

            <div className="relative mt-2 h-1 w-full overflow-hidden rounded-full border border-white/5 bg-slate-950">
              <div
                className="h-full w-full animate-pulse bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"
                style={{ animationDuration: "2s" }}
              />
            </div>

            <div className="mt-1 flex items-center gap-1.5 text-[8px] uppercase tracking-wider text-slate-500">
              <Terminal className="h-3 w-3 text-cyan-400" />
              compiling orbital geometries...
            </div>
          </div>
        </div>
      )}

      <SpaceViewport />

      <HologramHUD
        onOpenColonies={() => {
          setIsColoniesOpen((v) => !v);
          setIsConstellationOpen(false);
        }}
        onOpenConstellation={() => {
          setIsConstellationOpen((v) => !v);
          setIsColoniesOpen(false);
        }}
      />

      {tier !== "UNIVERSE" && activeSystem && <AgentTerminal />}

      {tier === "SATELLITE" && <PredictionSlip />}

      {isColoniesOpen && (
        <ColoniesConsole
          onClose={() => setIsColoniesOpen(false)}
        />
      )}

      {isConstellationOpen && (
        <ConstellationOverlay
          onClose={() => setIsConstellationOpen(false)}
        />
      )}

      <div className="pointer-events-none absolute inset-0 z-30 hologram-scanline opacity-25" />
    </main>
  );
}
