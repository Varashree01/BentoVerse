/**
 * Prediction market types and context helpers.
 *
 * Note: Actual bet submission is handled by /api/predictions/route.ts
 * which uses the official Bento SDK (sdk.user.bets.estimateBuy + sdk.user.bets.placeBet).
 * This file contains only type definitions used across components.
 */

export type PredictionChoice = "YES" | "NO";

export interface PredictionMarketContext {
  systemId: string;
  systemName: string;
  planetId: string;
  planetName: string;
  moonId: string;
  moonName: string;
  satelliteId: string;
  satelliteName: string;
  oddsYes: number;
  oddsNo: number;
  poolYes: number;
  poolNo: number;
}

export interface PredictionSubmissionRequest {
  market: PredictionMarketContext;
  choice: PredictionChoice;
  amount: number;
  walletAddress?: string | null;
}

export interface PredictionSubmissionResult {
  status: "ACCEPTED" | "SIMULATED";
  txHash: string;
  message: string;
}

export interface BentoMarketFeed {
  source: "realtime" | "poll";
  updatedAt: string;
  markets: BentoMarketUpdate[];
}

export interface BentoMarketUpdate {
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
  status?: "ACTIVE" | "PENDING" | "RESOLVED";
  updatedAt?: string;
}
