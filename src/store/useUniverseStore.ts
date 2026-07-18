import { create } from "zustand";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import {
  buildNavigationSnapshot,
  NAVIGATION_TRANSITION_MS,
  type NavigationSnapshot,
} from "@/lib/navigationEngine";
import { mapDuelsToUniverse } from "@/lib/bentoMapper";

export type NavTier = "UNIVERSE" | "SYSTEM" | "PLANET" | "MOON" | "SATELLITE";

export interface SatelliteData {
  id: string;
  name: string;
  type: string; // e.g. "WINNER", "TOTAL_RUNS"
  oddsYes: number;
  oddsNo: number;
  poolYes: number;
  poolNo: number;
  liquidity?: number;
  volume?: number;
  userPrediction?: "YES" | "NO";
  userAmount?: number;
  status: "ACTIVE" | "PENDING" | "RESOLVED";
  winner?: "YES" | "NO";
  collateralMode?: "usdc" | "credits";
}

export interface MoonData {
  id: string;
  name: string;
  date: string;
  satellites: SatelliteData[];
  position: [number, number, number]; // Rel to Planet
}

export interface PlanetData {
  id: string;
  name: string;
  description: string;
  moons: MoonData[];
  position: [number, number, number]; // Rel to System
  color: string;
}

export interface SystemData {
  id: string;
  name: string;
  agentName: string;
  agentAvatar: string;
  agentGreeting: string;
  planets: PlanetData[];
  position: [number, number, number]; // Rel to Universe
  color: string;
}

export interface Colony {
  id: string;
  name: string;
  seed: string;
  members: number;
  chats: { sender: string; message: string; time: string }[];
}

export interface UniverseState {
  // Navigation State
  tier: NavTier;
  activeSystem: SystemData | null;
  activePlanet: PlanetData | null;
  activeMoon: MoonData | null;
  activeSatellite: SatelliteData | null;
  navigation: NavigationSnapshot;
  
  // Camera Target
  cameraTarget: [number, number, number];
  cameraPosition: [number, number, number];
  
  // Wallet State
  walletAddress: string | null;
  walletBalance: number; // BENTO tokens/Credits
  isConnected: boolean;
  privateKey: string | null;
  jwtToken: string | null;
  managedAddress: string | null;
  eoaAddress: string | null;

  // Colony State
  colonies: Colony[];
  activeColonyId: string | null;

  // AI Chat Logs for Active Agent
  chatHistory: { role: "user" | "model"; content: string }[];
  isAiLoading: boolean;

  // Master Systems Registry
  systems: SystemData[];

  // Actions
  initializeWallet: () => Promise<void>;
  authenticateBento: (pkey: string) => Promise<void>;
  fetchRealBalances: () => Promise<void>;
  mintTestnetCredits: () => Promise<void>;
  setDynamicSystems: (duels: Parameters<typeof mapDuelsToUniverse>[0]) => void;
  connectWallet: () => void;
  disconnectWallet: () => void;
  
  zoomToSystem: (systemId: string) => void;
  zoomToPlanet: (planetId: string) => void;
  zoomToMoon: (moonId: string) => void;
  zoomToSatellite: (satelliteId: string) => void;
  zoomOut: () => void;
  resetNavigation: () => void;
  
  placePrediction: (amount: number, choice: "YES" | "NO") => Promise<void>;
  applyMarketUpdates: (updates: Array<{
    systemId: string;
    planetId: string;
    moonId: string;
    satelliteId: string;
    oddsYes?: number;
    oddsNo?: number;
    poolYes?: number;
    poolNo?: number;
    liquidity?: number;
    volume?: number;
    status?: SatelliteData["status"];
  }>) => void;
  addColony: (name: string, seed: string) => void;
  sendColonyMessage: (colonyId: string, sender: string, message: string) => void;
  clearChat: () => void;
  addChatMessage: (role: "user" | "model", content: string) => void;
  setAiLoading: (loading: boolean) => void;
}

// Systems start empty — populated from live Bento API on page load
const INITIAL_SYSTEMS: SystemData[] = [];

const INITIAL_NAVIGATION = buildNavigationSnapshot({
  layer: "UNIVERSE",
  selectedSportId: null,
  selectedTournamentId: null,
  selectedMatchId: null,
  selectedMarketId: null,
  cameraTarget: [0, 0, 0],
  cameraPosition: [0, 32, 42],
  transitionMs: NAVIGATION_TRANSITION_MS,
});

export const useUniverseStore = create<UniverseState>((set, get) => ({
  tier: "UNIVERSE",
  activeSystem: null,
  activePlanet: null,
  activeMoon: null,
  activeSatellite: null,
  navigation: INITIAL_NAVIGATION,
  
  cameraTarget: [0, 0, 0],
  cameraPosition: [0, 32, 42],
  
  walletAddress: null,
  walletBalance: 0,
  isConnected: false,
  privateKey: null,
  jwtToken: null,
  managedAddress: null,
  eoaAddress: null,

  colonies: [
    {
      id: "punters-paradise",
      name: "Punter's Planet",
      seed: "crypto-punter",
      members: 5,
      chats: [
        { sender: "Vitalik", message: "Formula 1 markets have high liquidity today.", time: "11:30" },
        { sender: "Satoshi", message: "Agreed, backing YES Satellite at 2.3x odds.", time: "11:32" }
      ]
    }
  ],
  activeColonyId: null,

  chatHistory: [],
  isAiLoading: false,

  systems: INITIAL_SYSTEMS,

  initializeWallet: async () => {
    try {
      let pkey = localStorage.getItem("bentoverse_wallet_pkey");
      if (!pkey) {
        pkey = generatePrivateKey();
        localStorage.setItem("bentoverse_wallet_pkey", pkey);
      }
      
      const account = privateKeyToAccount(pkey as `0x${string}`);
      const address = account.address;

      set({
        privateKey: pkey,
        eoaAddress: address,
        walletAddress: address,
      });

      await get().authenticateBento(pkey);
    } catch (e) {
      console.error("Zustand initializeWallet error:", e);
    }
  },

  authenticateBento: async (pkey: string) => {
    try {
      const account = privateKeyToAccount(pkey as `0x${string}`);
      const address = account.address;
      const ts = String(Math.floor(Date.now()));
      
      const message = `Bento.fun Login\n Timestamp: ${ts}\n Wallet: ${address}`;
      const signature = await account.signMessage({ message });

      const response = await fetch("/api/bento/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, signature, timestamp: ts })
      });

      const data = await response.json();
      if (data.success && data.token) {
        localStorage.setItem("bentoverse_jwt_token", data.token);
        localStorage.setItem("bentoverse_managed_address", data.user.address);

        set({
          jwtToken: data.token,
          managedAddress: data.user.address,
          walletAddress: data.user.address, // Update shown address to managed account address
          isConnected: true,
        });

        // Fetch balance
        await get().fetchRealBalances();
      }
    } catch (error) {
      console.error("Zustand authenticateBento error:", error);
    }
  },

  fetchRealBalances: async () => {
    const { jwtToken } = get();
    if (!jwtToken) return;

    try {
      const response = await fetch("/api/bento/balance", {
        headers: { "Authorization": `Bearer ${jwtToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        // balance field from sdk.user.polymarket.getBalance() — accept any numeric or string field
        const reported =
          typeof data.balance === "number" ? data.balance
          : typeof data.balance === "string" ? parseFloat(data.balance)
          : typeof data.credits === "number" ? data.credits
          : typeof data.credits === "string" ? parseFloat(data.credits)
          : typeof data.usdcBalance === "number" ? data.usdcBalance
          : typeof data.usdcBalance === "string" ? parseFloat(data.usdcBalance)
          : 0;
        set({ walletBalance: reported });
      }
    } catch (error) {
      console.error("Zustand fetchRealBalances error:", error);
    }
  },

  mintTestnetCredits: async () => {
    const { managedAddress } = get();
    if (!managedAddress) return;

    try {
      set({ isAiLoading: true });
      const response = await fetch("/api/bento/mint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userAddress: managedAddress })
      });
      if (response.ok) {
        // Wait 4 seconds for on-chain block mining
        await new Promise(r => setTimeout(r, 4000));
        await get().fetchRealBalances();
      }
    } catch (error) {
      console.error("Zustand mintTestnetCredits error:", error);
    } finally {
      set({ isAiLoading: false });
    }
  },

  setDynamicSystems: (duels: Parameters<typeof mapDuelsToUniverse>[0]) => {
    const systems = mapDuelsToUniverse(duels);
    
    // Preserve active selection
    const state = get();
    const activeSystem = state.activeSystem ? systems.find((s) => s.id === state.activeSystem?.id) ?? null : null;
    const activePlanet = activeSystem && state.activePlanet ? activeSystem.planets.find((p) => p.id === state.activePlanet?.id) ?? null : null;
    const activeMoon = activePlanet && state.activeMoon ? activePlanet.moons.find((m) => m.id === state.activeMoon?.id) ?? null : null;
    const activeSatellite = activeMoon && state.activeSatellite ? activeMoon.satellites.find((s) => s.id === state.activeSatellite?.id) ?? null : null;

    set({
      systems,
      activeSystem,
      activePlanet,
      activeMoon,
      activeSatellite
    });
  },

  connectWallet: () => {
    get().initializeWallet();
  },

  disconnectWallet: () => {
    localStorage.removeItem("bentoverse_wallet_pkey");
    localStorage.removeItem("bentoverse_jwt_token");
    localStorage.removeItem("bentoverse_managed_address");
    set({
      privateKey: null,
      jwtToken: null,
      managedAddress: null,
      eoaAddress: null,
      walletAddress: null,
      isConnected: false,
      walletBalance: 0,
      chatHistory: []
    });
  },

  resetNavigation: () => set({
    tier: "UNIVERSE",
    activeSystem: null,
    activePlanet: null,
    activeMoon: null,
    activeSatellite: null,
    cameraTarget: [0, 0, 0],
    cameraPosition: [0, 32, 42],
    navigation: INITIAL_NAVIGATION,
    chatHistory: []
  }),

  zoomToSystem: (systemId) => {
    const sys = get().systems.find((s) => s.id === systemId);
    if (!sys) return;
    
    set({
      tier: "SYSTEM",
      activeSystem: sys,
      activePlanet: null,
      activeMoon: null,
      activeSatellite: null,
      cameraTarget: sys.position,
      cameraPosition: [sys.position[0], sys.position[1] + 12, sys.position[2] + 16],
      navigation: buildNavigationSnapshot({
        layer: "SPORT",
        selectedSportId: sys.id,
        selectedTournamentId: null,
        selectedMatchId: null,
        selectedMarketId: null,
        cameraTarget: sys.position,
        cameraPosition: [sys.position[0], sys.position[1] + 12, sys.position[2] + 16],
        transitionMs: NAVIGATION_TRANSITION_MS,
      }),
      chatHistory: [{ role: "model", content: sys.agentGreeting }]
    });
  },

  zoomToPlanet: (planetId) => {
    const sys = get().activeSystem;
    if (!sys) return;
    const planet = sys.planets.find((p) => p.id === planetId);
    if (!planet) return;

    const absPlanetPos: [number, number, number] = [
      sys.position[0] + planet.position[0],
      sys.position[1] + planet.position[1],
      sys.position[2] + planet.position[2]
    ];

    set({
      tier: "PLANET",
      activePlanet: planet,
      activeMoon: null,
      activeSatellite: null,
      cameraTarget: absPlanetPos,
      cameraPosition: [absPlanetPos[0], absPlanetPos[1] + 5, absPlanetPos[2] + 8],
      navigation: buildNavigationSnapshot({
        layer: "TOURNAMENT",
        selectedSportId: sys.id,
        selectedTournamentId: planet.id,
        selectedMatchId: null,
        selectedMarketId: null,
        cameraTarget: absPlanetPos,
        cameraPosition: [absPlanetPos[0], absPlanetPos[1] + 5, absPlanetPos[2] + 8],
        transitionMs: NAVIGATION_TRANSITION_MS,
      }),
    });
  },

  zoomToMoon: (moonId) => {
    const sys = get().activeSystem;
    const planet = get().activePlanet;
    if (!sys || !planet) return;
    const moon = planet.moons.find((m) => m.id === moonId);
    if (!moon) return;

    const absMoonPos: [number, number, number] = [
      sys.position[0] + planet.position[0] + moon.position[0],
      sys.position[1] + planet.position[1] + moon.position[1],
      sys.position[2] + planet.position[2] + moon.position[2]
    ];

    set({
      tier: "MOON",
      activeMoon: moon,
      activeSatellite: null,
      cameraTarget: absMoonPos,
      cameraPosition: [absMoonPos[0], absMoonPos[1] + 2.5, absMoonPos[2] + 4],
      navigation: buildNavigationSnapshot({
        layer: "MATCH",
        selectedSportId: sys.id,
        selectedTournamentId: planet.id,
        selectedMatchId: moon.id,
        selectedMarketId: null,
        cameraTarget: absMoonPos,
        cameraPosition: [absMoonPos[0], absMoonPos[1] + 2.5, absMoonPos[2] + 4],
        transitionMs: NAVIGATION_TRANSITION_MS,
      }),
    });
  },

  zoomToSatellite: (satelliteId) => {
    const sys = get().activeSystem;
    const planet = get().activePlanet;
    const moon = get().activeMoon;
    if (!sys || !planet || !moon) return;
    const sat = moon.satellites.find((s) => s.id === satelliteId);
    if (!sat) return;

    const satIndex = moon.satellites.findIndex((s) => s.id === satelliteId);
    const angle = (satIndex / moon.satellites.length) * Math.PI * 2;
    const radius = 1.0;
    
    const absSatPos: [number, number, number] = [
      sys.position[0] + planet.position[0] + moon.position[0] + Math.cos(angle) * radius,
      sys.position[1] + planet.position[1] + moon.position[1],
      sys.position[2] + planet.position[2] + moon.position[2] + Math.sin(angle) * radius
    ];

    set({
      tier: "SATELLITE",
      activeSatellite: sat,
      cameraTarget: absSatPos,
      cameraPosition: [absSatPos[0], absSatPos[1] + 1, absSatPos[2] + 1.8],
      navigation: buildNavigationSnapshot({
        layer: "MARKET",
        selectedSportId: sys.id,
        selectedTournamentId: planet.id,
        selectedMatchId: moon.id,
        selectedMarketId: sat.id,
        cameraTarget: absSatPos,
        cameraPosition: [absSatPos[0], absSatPos[1] + 1, absSatPos[2] + 1.8],
        transitionMs: NAVIGATION_TRANSITION_MS,
      }),
    });
  },

  zoomOut: () => {
    const { tier, activeSystem, activePlanet, activeMoon } = get();
    if (tier === "SATELLITE") {
      if (activeMoon) get().zoomToMoon(activeMoon.id);
    } else if (tier === "MOON") {
      if (activePlanet) get().zoomToPlanet(activePlanet.id);
    } else if (tier === "PLANET") {
      if (activeSystem) get().zoomToSystem(activeSystem.id);
    } else if (tier === "SYSTEM") {
      get().resetNavigation();
    }
  },

  placePrediction: async (amount, choice) => {
    const { activeSystem, activePlanet, activeMoon, activeSatellite, jwtToken, walletBalance } = get();
    if (!activeSystem || !activePlanet || !activeMoon || !activeSatellite || !jwtToken || walletBalance < amount) return;

    set({ isAiLoading: true });

    try {
      const response = await fetch("/api/predictions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify({
          duelId: activeSatellite.id,
          choice,
          amount,
          collateralMode: "credits",
          options: ["YES", "NO"],
          duelType: "PREDICTION"
        })
      });

      const resData = await response.json();

      // Refresh balances on-chain
      await get().fetchRealBalances();

      // Deduct balance locally if indexer is lagging
      set((state) => ({
        walletBalance: Math.max(0, state.walletBalance - amount),
      }));

      // Add bet confirmation to chat
      const confirmationMsg = `Successfully predicted ${amount} Credits on '${activeSatellite.name}' to be ${choice}. Hash: ${resData.txHash.slice(0, 10)}... (Status: ${resData.status})`;
      
      set((state) => ({
        chatHistory: [
          ...state.chatHistory,
          { role: "model", content: confirmationMsg }
        ]
      }));

      // Update the satellite locally
      const updatedSystems = get().systems.map((sys) => {
        if (sys.id !== activeSystem.id) return sys;
        return {
          ...sys,
          planets: sys.planets.map((pl) => {
            if (pl.id !== activePlanet.id) return pl;
            return {
              ...pl,
              moons: pl.moons.map((m) => {
                if (m.id !== activeMoon.id) return m;
                return {
                  ...m,
                  satellites: m.satellites.map((s) => {
                    if (s.id !== activeSatellite.id) return s;
                    const newPoolYes = choice === "YES" ? s.poolYes + amount : s.poolYes;
                    const newPoolNo = choice === "NO" ? s.poolNo + amount : s.poolNo;
                    const totalPool = newPoolYes + newPoolNo;
                    const newOddsYes = Number((totalPool / newPoolYes).toFixed(2));
                    const newOddsNo = Number((totalPool / newPoolNo).toFixed(2));

                    return {
                      ...s,
                      poolYes: newPoolYes,
                      poolNo: newPoolNo,
                      oddsYes: newOddsYes,
                      oddsNo: newOddsNo,
                      liquidity: totalPool,
                      volume: (s.volume || 0) + amount,
                      userPrediction: choice,
                      userAmount: (s.userAmount || 0) + amount
                    };
                  })
                };
              })
            };
          })
        };
      });

      const sys = updatedSystems.find((s) => s.id === activeSystem.id)!;
      const pl = sys.planets.find((p) => p.id === activePlanet.id)!;
      const mn = pl.moons.find((m) => m.id === activeMoon.id)!;
      const sat = mn.satellites.find((s) => s.id === activeSatellite.id)!;

      set({
        systems: updatedSystems,
        activeSystem: sys,
        activePlanet: pl,
        activeMoon: mn,
        activeSatellite: sat
      });

    } catch (error: unknown) {
      console.error("Place prediction error:", error);
    } finally {
      set({ isAiLoading: false });
    }
  },

  applyMarketUpdates: (updates) => {
    if (!updates.length) return;

    const updatedSystems = get().systems.map((system) => {
      const systemUpdates = updates.filter((update) => update.systemId === system.id);
      if (!systemUpdates.length) return system;

      let systemChanged = false;

      const planets = system.planets.map((planet) => {
        const planetUpdates = systemUpdates.filter((update) => update.planetId === planet.id);
        if (!planetUpdates.length) return planet;

        let planetChanged = false;

        const moons = planet.moons.map((moon) => {
          const moonUpdates = planetUpdates.filter((update) => update.moonId === moon.id);
          if (!moonUpdates.length) return moon;

          let moonChanged = false;

          const satellites = moon.satellites.map((satellite) => {
            const update = moonUpdates.find((entry) => entry.satelliteId === satellite.id);
            if (!update) return satellite;

            const nextSatellite: SatelliteData = {
              ...satellite,
              ...(update.oddsYes !== undefined ? { oddsYes: update.oddsYes } : {}),
              ...(update.oddsNo !== undefined ? { oddsNo: update.oddsNo } : {}),
              ...(update.poolYes !== undefined ? { poolYes: update.poolYes } : {}),
              ...(update.poolNo !== undefined ? { poolNo: update.poolNo } : {}),
              ...(update.liquidity !== undefined ? { liquidity: update.liquidity } : {}),
              ...(update.volume !== undefined ? { volume: update.volume } : {}),
              ...(update.status !== undefined ? { status: update.status } : {}),
            };

            const changed =
              nextSatellite.oddsYes !== satellite.oddsYes ||
              nextSatellite.oddsNo !== satellite.oddsNo ||
              nextSatellite.poolYes !== satellite.poolYes ||
              nextSatellite.poolNo !== satellite.poolNo ||
              nextSatellite.liquidity !== satellite.liquidity ||
              nextSatellite.volume !== satellite.volume ||
              nextSatellite.status !== satellite.status;

            if (changed) {
              moonChanged = true;
            }

            return changed ? nextSatellite : satellite;
          });

          if (moonChanged) {
            planetChanged = true;
            return { ...moon, satellites };
          }

          return moon;
        });

        if (planetChanged) {
          systemChanged = true;
          return { ...planet, moons };
        }

        return planet;
      });

      return systemChanged ? { ...system, planets } : system;
    });

    const state = get();
    const activeSystem = state.activeSystem ? updatedSystems.find((system) => system.id === state.activeSystem?.id) ?? state.activeSystem : null;
    const activePlanet = activeSystem && state.activePlanet ? activeSystem.planets.find((planet) => planet.id === state.activePlanet?.id) ?? state.activePlanet : null;
    const activeMoon = activePlanet && state.activeMoon ? activePlanet.moons.find((moon) => moon.id === state.activeMoon?.id) ?? state.activeMoon : null;
    const activeSatellite = activeMoon && state.activeSatellite ? activeMoon.satellites.find((satellite) => satellite.id === state.activeSatellite?.id) ?? state.activeSatellite : null;

    set({
      systems: updatedSystems,
      activeSystem,
      activePlanet,
      activeMoon,
      activeSatellite,
    });
  },

  addColony: (name, seed) => {
    const newColony: Colony = {
      id: name.toLowerCase().replace(/\s+/g, "-"),
      name,
      seed,
      members: 1,
      chats: []
    };
    set({
      colonies: [...get().colonies, newColony]
    });
  },

  sendColonyMessage: (colonyId, sender, message) => {
    const updated = get().colonies.map((col) => {
      if (col.id !== colonyId) return col;
      return {
        ...col,
        chats: [
          ...col.chats,
          { sender, message, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ]
      };
    });
    set({ colonies: updated });
  },

  clearChat: () => set({ chatHistory: [] }),
  
  addChatMessage: (role, content) => set({
    chatHistory: [...get().chatHistory, { role, content }]
  }),

  setAiLoading: (loading) => set({ isAiLoading: loading })
}));
