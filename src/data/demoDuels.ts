import type { BentoDuel } from "@/lib/bentoMapper";

export const DEMO_DUELS: BentoDuel[] = [
  {
    duelId: "football-1",
    category: "Football",
    betString: "Arsenal vs Chelsea",
    startTime: Math.floor(Date.now() / 1000) + 86400,
    description: "Premier League",
    totalBetAmount: "45000",
    totalBetAmountUsdc: "45000",
    status: 1,
    tags: ["Premier League", "England"],
    options: ["YES", "NO"],
    collateralMode: "credits",
    liquidityBreakdown: {
      option0: { usdcAmount: "24000" },
      option1: { usdcAmount: "21000" }
    }
  },

  {
    duelId: "football-2",
    category: "Football",
    betString: "Liverpool vs Manchester City",
    startTime: Math.floor(Date.now() / 1000) + 172800,
    description: "Premier League",
    totalBetAmount: "52000",
    totalBetAmountUsdc: "52000",
    status: 1,
    tags: ["Premier League"],
    options: ["YES", "NO"],
    collateralMode: "credits",
    liquidityBreakdown: {
      option0: { usdcAmount: "26000" },
      option1: { usdcAmount: "26000" }
    }
  },

  {
    duelId: "cricket-1",
    category: "Cricket",
    betString: "RCB vs CSK",
    startTime: Math.floor(Date.now() / 1000) + 72000,
    description: "IPL",
    totalBetAmount: "67000",
    totalBetAmountUsdc: "67000",
    status: 1,
    tags: ["IPL"],
    options: ["YES", "NO"],
    collateralMode: "credits",
    liquidityBreakdown: {
      option0: { usdcAmount: "32000" },
      option1: { usdcAmount: "35000" }
    }
  },

  {
    duelId: "cricket-2",
    category: "Cricket",
    betString: "India vs Australia",
    startTime: Math.floor(Date.now() / 1000) + 250000,
    description: "ICC",
    totalBetAmount: "88000",
    totalBetAmountUsdc: "88000",
    status: 1,
    tags: ["ICC"],
    options: ["YES", "NO"],
    collateralMode: "credits",
    liquidityBreakdown: {
      option0: { usdcAmount: "43000" },
      option1: { usdcAmount: "45000" }
    }
  },

  {
    duelId: "f1-1",
    category: "Formula 1",
    betString: "Monaco Grand Prix",
    startTime: Math.floor(Date.now() / 1000) + 95000,
    description: "Race Winner",
    totalBetAmount: "71000",
    totalBetAmountUsdc: "71000",
    status: 1,
    tags: ["Monaco GP"],
    options: ["YES", "NO"],
    collateralMode: "credits",
    liquidityBreakdown: {
      option0: { usdcAmount: "36000" },
      option1: { usdcAmount: "35000" }
    }
  },

  {
    duelId: "tennis-1",
    category: "Tennis",
    betString: "Djokovic vs Alcaraz",
    startTime: Math.floor(Date.now() / 1000) + 60000,
    description: "Wimbledon",
    totalBetAmount: "39000",
    totalBetAmountUsdc: "39000",
    status: 1,
    tags: ["Wimbledon"],
    options: ["YES", "NO"],
    collateralMode: "credits",
    liquidityBreakdown: {
      option0: { usdcAmount: "20000" },
      option1: { usdcAmount: "19000" }
    }
  },

  {
    duelId: "basketball-1",
    category: "Basketball",
    betString: "Lakers vs Celtics",
    startTime: Math.floor(Date.now() / 1000) + 85000,
    description: "NBA",
    totalBetAmount: "64000",
    totalBetAmountUsdc: "64000",
    status: 1,
    tags: ["NBA"],
    options: ["YES", "NO"],
    collateralMode: "credits",
    liquidityBreakdown: {
      option0: { usdcAmount: "33000" },
      option1: { usdcAmount: "31000" }
    }
  },

  {
    duelId: "games-1",
    category: "Games",
    betString: "Team Liquid vs G2",
    startTime: Math.floor(Date.now() / 1000) + 100000,
    description: "Valorant",
    totalBetAmount: "50000",
    totalBetAmountUsdc: "50000",
    status: 1,
    tags: ["Valorant"],
    options: ["YES", "NO"],
    collateralMode: "credits",
    liquidityBreakdown: {
      option0: { usdcAmount: "25000" },
      option1: { usdcAmount: "25000" }
    }
  }
];  