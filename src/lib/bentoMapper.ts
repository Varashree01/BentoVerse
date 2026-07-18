import { SystemData, PlanetData, MoonData, SatelliteData } from "@/store/useUniverseStore";

/**
 * BentoDuel — shape of a duel returned by sdk.public.duels.list()
 * These are the only fields we rely on from the live API.
 */
export interface BentoDuel {
  duelId: string;
  category: string | null;
  betString: string;
  startTime?: number | null;
  description?: string | null;
  totalBetAmount: string | number;
  totalBetAmountUsdc?: string | number;
  totalBetAmountUSDC?: string | number;
  status: number | string;
  tags?: string[];
  leagueId?: string | null;
  parentMarketId?: string | null;
  // parentMarketId is null in all current live Bento data — no child duel logic needed
  options?: string[];
  collateralMode?: string;
  liquidityBreakdown?: {
    option0?: { usdcAmount?: string | number };
    option1?: { usdcAmount?: string | number };
  } | null;
  winner?: number;
}

/**
 * Sport-level metadata for the universe visual layer.
 * These are cosmetic only — no hardcoded match or league data.
 */
const SPORT_METADATA: Record<string, {
  name: string;
  color: string;
  agentName: string;
  agentAvatar: string;
  agentGreeting: string;
}> = {
  "football": {
    name: "Football System",
    color: "#10b981",
    agentName: "GafferAI",
    agentAvatar: "⚽",
    agentGreeting: "Tactical telemetry online. GafferAI at your service. Ask me about lineups, match status, or odds."
  },
  "cricket": {
    name: "Cricket System",
    color: "#f59e0b",
    agentName: "GullyBot-9000",
    agentAvatar: "🏏",
    agentGreeting: "Howzzat! I am GullyBot, your AI Cricket expert. Ask me about match-ups, pitch conditions, or odds."
  },
  "formula 1": {
    name: "Formula 1 System",
    color: "#ef4444",
    agentName: "PaddockBot",
    agentAvatar: "🏎️",
    agentGreeting: "PaddockBot online. Ready to analyze tire strategies, DRS zones, or grid telemetry."
  },
  "tennis": {
    name: "Tennis System",
    color: "#84cc16",
    agentName: "NetBot",
    agentAvatar: "🎾",
    agentGreeting: "Quiet please. NetBot here. Ask me about player serve rates, surface performance, or tiebreak odds."
  },
  "basketball": {
    name: "Basketball System",
    color: "#f97316",
    agentName: "HoopBot",
    agentAvatar: "🏀",
    agentGreeting: "Swish! HoopBot ready. Ask me about court dynamics, player stats, or live odds."
  },
  "baseball": {
    name: "Baseball System",
    color: "#eab308",
    agentName: "SluggerAI",
    agentAvatar: "⚾",
    agentGreeting: "Play ball! SluggerAI online. Ask me about pitcher matchups, runs line, or team stats."
  },
  "american football": {
    name: "American Football System",
    color: "#8b5cf6",
    agentName: "BlitzAI",
    agentAvatar: "🏈",
    agentGreeting: "BlitzAI online. Ask me about quarterback matchups, spread lines, or play-by-play odds."
  },
  "hockey": {
    name: "Hockey System",
    color: "#06b6d4",
    agentName: "PuckAI",
    agentAvatar: "🏒",
    agentGreeting: "Ice check! PuckAI on the rink. Ask me about power plays, goalie save rates, or puck line odds."
  },
  "games": {
    name: "Gaming System",
    color: "#a855f7",
    agentName: "ViperAI",
    agentAvatar: "🎮",
    agentGreeting: "GG! ViperAI logged in. Ask me about CS2/Valorant bracket projections, team stats, or live odds."
  },
};

/**
 * mapDuelsToUniverse
 *
 * Converts live Bento duels into the BentoVerse universe hierarchy:
 *   Sport (System) → Tags-derived group (Planet) → Duel (Moon with single Satellite)
 *
 * Rules:
 * - No hardcoded sports, leagues, or matches.
 * - leagueId is null for all current live duels — grouping uses tags or falls back to "Open Markets".
 * - parentMarketId is null for all current live duels — no child duel logic.
 * - Everything generated from live Bento data only.
 */
export function mapDuelsToUniverse(duels: BentoDuel[]): SystemData[] {
  if (!duels || duels.length === 0) return [];

  // 1. Group duels by category → Sport (System)
  const categoryGroups: Record<string, BentoDuel[]> = {};
  duels.forEach(duel => {
    const category = duel.category ?? "General";
    if (!categoryGroups[category]) {
      categoryGroups[category] = [];
    }
    categoryGroups[category].push(duel);
  });

  const categories = Object.keys(categoryGroups);

  const systems: SystemData[] = categories.map((category, sysIndex) => {
    const rawCategory = category.toLowerCase();
    const meta = SPORT_METADATA[rawCategory] ?? {
      name: `${category} System`,
      color: "#3b82f6",
      agentName: "SportAI",
      agentAvatar: "🏆",
      agentGreeting: `Hello! I am SportAI, analyzing the ${category} universe. Ask me about current markets and odds.`
    };

    // Distribute systems in a circle of radius 26 around the universe origin
    const sysAngle = (sysIndex / categories.length) * Math.PI * 2;
    const sysPosition: [number, number, number] = [
      Number((Math.cos(sysAngle) * 26).toFixed(2)),
      0,
      Number((Math.sin(sysAngle) * 26).toFixed(2)),
    ];

    const categoryDuels = categoryGroups[category];

    // 2. Group duels into Planet clusters using tags.
    // Extract a meaningful group from tags (e.g. "IPL", "NBA", "Champions League").
    // leagueId is null in all current live data, so we derive from tags.
    const planetGroups: Record<string, BentoDuel[]> = {};

    categoryDuels.forEach(duel => {
      // Extract a "league" from tags: skip category-matching tags, pick first remaining
      const groupKey = deriveGroupFromTags(duel.tags, rawCategory) ?? "Open Markets";
      const key = groupKey.toUpperCase();
      if (!planetGroups[key]) {
        planetGroups[key] = [];
      }
      planetGroups[key].push(duel);
    });

    const planetEntries = Object.entries(planetGroups);

    const planets: PlanetData[] = planetEntries.map(([planetName, duelsInPlanet], planetIdx) => {
      const planetAngle = (planetIdx / planetEntries.length) * Math.PI * 2;
      const planetPos: [number, number, number] = [
        Number((Math.cos(planetAngle) * 4.5).toFixed(2)),
        0,
        Number((Math.sin(planetAngle) * 4.5).toFixed(2)),
      ];

      // 3. Each duel becomes a Moon with exactly one Satellite (market).
      // parentMarketId is null for all current live duels, so no grouping by parent.
      const moons: MoonData[] = duelsInPlanet.map((duel, moonIdx) => {
        const moonAngle = (moonIdx / duelsInPlanet.length) * Math.PI * 2;
        const moonPos: [number, number, number] = [
          Number((Math.cos(moonAngle) * 1.6).toFixed(2)),
          0,
          Number((Math.sin(moonAngle) * 1.6).toFixed(2)),
        ];

        return {
          id: `moon-${duel.duelId}`,
          name: duel.betString ?? "Market",
          date: duel.startTime
            ? new Date(Number(duel.startTime) * 1000).toLocaleString()
            : "Schedule unavailable",
          satellites: [mapDuelToSatellite(duel)],
          position: moonPos,
        };
      });

      return {
        id: `${rawCategory}-${planetName.toLowerCase().replace(/\s+/g, "-")}`,
        name: planetName,
        description: `${duelsInPlanet.length} active markets in ${category} / ${planetName}.`,
        position: planetPos,
        color: meta.color,
        moons,
      };
    });

    return {
      id: rawCategory,
      name: meta.name,
      agentName: meta.agentName,
      agentAvatar: meta.agentAvatar,
      agentGreeting: meta.agentGreeting,
      planets,
      position: sysPosition,
      color: meta.color,
    };
  });

  return systems;
}

/**
 * Derive a group label from a duel's tags array.
 * Tries to find a meaningful non-category tag to use as a planet name.
 */
function deriveGroupFromTags(tags: string[] | undefined, categoryRaw: string): string | null {
  if (!tags || tags.length === 0) return null;

  for (const tag of tags) {
    const t = tag.toLowerCase().trim();
    // Skip tags that match the category itself
    if (t === categoryRaw) continue;
    // Skip meta tags that look like system tags (by:, cat:, oracle:, acct:)
    if (/^(by:|cat:|oracle:|acct:|spitebet|viral)/.test(t)) continue;
    // Use the first meaningful tag as the group
    if (t.length > 1) return tag;
  }
  return null;
}

/**
 * mapDuelToSatellite
 *
 * Converts a single live Bento duel into a SatelliteData market object.
 * Odds derived from liquidity breakdown; falls back to 2.0 if no liquidity.
 */
function mapDuelToSatellite(duel: BentoDuel): SatelliteData {
  const option0Usdc = Number(duel.liquidityBreakdown?.option0?.usdcAmount ?? 0);
  const option1Usdc = Number(duel.liquidityBreakdown?.option1?.usdcAmount ?? 0);

  const totalPool = option0Usdc + option1Usdc;
  let oddsYes = 0;
  let oddsNo = 0;

  if (totalPool > 0) {
    oddsYes = option0Usdc > 0 ? Number((totalPool / option0Usdc).toFixed(2)) : 0;
    oddsNo = option1Usdc > 0 ? Number((totalPool / option1Usdc).toFixed(2)) : 0;
  }

  const isResolved = typeof duel.winner === "number" && duel.winner >= 0;
  const isCancelled = duel.status === 5;

  return {
    id: duel.duelId,
    name: duel.betString,
    type: duel.category ?? "General",
    oddsYes,
    oddsNo,
    poolYes: option0Usdc,
    poolNo: option1Usdc,
    liquidity: totalPool,
    volume: Number(duel.totalBetAmountUsdc ?? duel.totalBetAmount ?? totalPool),
    status: isResolved ? "RESOLVED" : !isCancelled ? "ACTIVE" : "PENDING",
    winner: isResolved
      ? duel.winner === 0
        ? "YES"
        : "NO"
      : undefined,
    collateralMode: (duel.collateralMode as "usdc" | "credits") ?? "credits",
  };
}
