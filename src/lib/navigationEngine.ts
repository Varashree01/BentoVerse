export type NavigationLayer = "UNIVERSE" | "SPORT" | "TOURNAMENT" | "MATCH" | "MARKET";

export interface NavigationSnapshot {
  layer: NavigationLayer;
  selectedSportId: string | null;
  selectedTournamentId: string | null;
  selectedMatchId: string | null;
  selectedMarketId: string | null;
  cameraTarget: [number, number, number];
  cameraPosition: [number, number, number];
  transitionMs: number;
}

export const NAVIGATION_TRANSITION_MS = 1000;

export function buildNavigationSnapshot(snapshot: NavigationSnapshot): NavigationSnapshot {
  return snapshot;
}

export function getPreviousNavigationLayer(layer: NavigationLayer): NavigationLayer {
  switch (layer) {
    case "MARKET":
      return "MATCH";
    case "MATCH":
      return "TOURNAMENT";
    case "TOURNAMENT":
      return "SPORT";
    case "SPORT":
      return "UNIVERSE";
    case "UNIVERSE":
    default:
      return "UNIVERSE";
  }
}
