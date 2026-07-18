# BentoVerse: Spatial OS for Prediction Markets (Specification & Architecture)

This document outlines the product requirements, features, user flows, database design, and technical architecture for **BentoVerse**—a Spatial Operating System for prediction markets built on the **Bento Protocol SDK**.

---

## 1. Product Requirements Document (PRD)

### 1.1 Executive Summary
**BentoVerse** is a Spatial Operating System that reimagines how users explore, analyze, and participate in decentralized prediction markets. Built on the **Bento Protocol SDK**, it replaces lists, cards, and tables with a fully interactive 3D WebGL cosmos. Users navigate markets by physically traveling from the galaxy level down to individual betting contract satellites, making predictions through holographic terminals inside the 3D space.

### 1.2 Core Paradigm: Spatial Operating System
Every interaction in BentoVerse is native to the 3D viewport. Floating HUDs, camera focus zooms, and orbital mechanics serve as the "menus" and "navigation bar." 
*   **Zero Page Reloads**: Navigating between sports, tournaments, matches, and markets is executed via smooth WebGL camera interpolation.
*   **Spatial Prediction Terminals**: Prediction slips and odds charts materialize as hologram consoles projected directly from 3D assets in space.

### 1.3 Key Metrics (Hackathon Focus)
*   **Time-to-Transaction**: Time taken to locate a match and place an on-chain prediction using the 3D coordinate navigation.
*   **Frame Stability**: Solid **60 FPS** rendering of the active systems, optimizing polycount and sharing WebGL contexts.
*   **AI Responsiveness**: Contextual response latency under **1.5 seconds** for sport agents explaining odds.

---

## 2. Complete Feature List (Spatial OS Architecture)

### 2.1 Spatial Navigation Engine (The Cosmosphere)
*   **WebGL Infinite Canvas**: A backdrop containing starfields, dust nebulas, and orbit paths.
*   **Semantic Zooming**:
    1.  **Universe View**: Galaxies representing active sports (Cricket, Football, esports).
    2.  **Solar System (Sport)**: A sun (the sport core) surrounded by orbiting Planets (Tournaments).
    3.  **Planet (Tournament)**: A planet surrounded by orbiting Moons (Individual Matches).
    4.  **Moon (Match)**: A moon surrounded by orbiting Satellites (Active Prediction Markets).
    5.  **Satellite (Prediction Market)**: An interactable node containing the contract metrics.
*   **Targeting HUD**: Click-to-lock camera centering that glides the viewport smoothly through the orbital tiers.

### 2.2 Prediction Satellites (Bento SDK Gateway)
*   **Holographic Terminal Overlay**: Clicking a satellite projects a glassmorphic sidebar/HUD containing:
    *   **Bento SDK Contract State**: Current pool sizes, Yes/No token ratios, and live odds.
    *   **Interactive Stake Console**: Input fields to connect Web3 wallets, sign transactions, and buy prediction shares.
*   **Market Status Beacons**: Satellites glow blue for active markets, green for resolved (winning outcomes), and amber for closed/pending verification.

### 2.3 Solar System AI Agents
*   **Spatial Hologram Avatar**: An interactable 3D hologram floating near each Solar System's central sun.
*   **Odds Interpreter**: Analyzes Bento contract balances, translates pool ratios into human-readable odds, and forecasts potential payouts.
*   **Sport-Specific Context Engine**: Answers queries regarding team form, injury updates, historical head-to-heads, and current weather constraints (e.g., cricket rain delay probabilities).

### 2.4 Multiplayer Colonies (Private Worlds)
*   **Colony Planet Generation**: Users can generate custom, private 3D planets (Colonies) using seed-based procedurally textured spheres.
*   **Orbital Chat Feeds**: Live messages from colony members float as orbiting text beacons around the planet.
*   **Colony Leaderboard Rings**: Dynamic planetary rings where leader rankings are extruded as glowing heights around the colony sphere.

### 2.5 Memory Constellations (Personal Star Maps)
*   **Observatory mode**: A separate viewport quadrant where the user's historical predictions are mapped as connected stars forming custom constellations.
*   **Historical Replays**: Clicking a star lights up the constellation pathway, triggering the AI agent to replay the match outcome, payout details, and write a summary of the user's "historical prophecy."

---

## 3. User Personas

```mermaid
graph TD
    A[BentoVerse Spatial OS] --> B[Siddharth: The Cricket Enthusiast]
    A --> C[Alex: The DeFi Degenerate]
    A --> D[Sarah: The Social Predictor]
    
    B --> B1["Navigates IPL Planet, queries Cricket AI Agent about weather/pitches"]
    C --> C1["Speeds through 3D orbits, interacts with Satellites, checks Bento pool parameters"]
    D --> D1["Creates private 'Gooners Colony', chats with friends in-orbit, compares scores"]
```

### 3.1 Siddharth (The Cricket Enthusiast)
*   **Background**: 24-year-old sports analyst.
*   **Needs**: Needs fast access to match parameters, expert summaries, and historical trends for tournaments like the IPL.
*   **Pain Points**: Text-heavy sports betting sites are cluttering, confusing, and feel untrustworthy.
*   **Usage**: Zooms into Cricket Solar System $\rightarrow$ IPL Planet, interacts with the AI agent to clarify MI vs CSK odds, and reviews match Moons.

### 3.2 Alex (The DeFi Degenerate)
*   **Background**: 29-year-old liquidity provider and Web3 native.
*   **Needs**: Fast prediction submissions, direct smart contract analytics, and clear visualization of market pools.
*   **Pain Points**: Standard prediction dashboards hide the underlying pool maths.
*   **Usage**: Navigates straight to the satellites, reads pool numbers directly from the holographic panels, and signs predictions.

### 3.3 Sarah (The Social Predictor)
*   **Background**: 22-year-old gaming streamer.
*   **Needs**: A fun, visual environment to compete with friends, mock leaderboards, and co-predict on esports tournaments.
*   **Pain Points**: Prediction sites are solitary and lack community features.
*   **Usage**: Spawns a custom 3D Colony planet, invites her subscribers, and hosts a live leaderboard ring.

---

## 4. User Journeys

### 4.1 Navigating and Placing a Prediction
```mermaid
sequenceDiagram
    participant User
    participant Camera
    participant UI as Holographic HUD
    participant SDK as Bento SDK Contracts
    
    User->>Camera: Click 'Cricket Solar System'
    Camera->>Camera: Glide into system focus
    User->>Camera: Click 'IPL Planet'
    Camera->>Camera: Zoom to planet orbit showing Moons
    User->>Camera: Select 'MI vs CSK Moon'
    Camera->>Camera: Focus on Moon and its orbiting Satellites
    User->>Camera: Click 'Winner Satellite'
    UI->>UI: Fade-in holographic HUD overlay
    SDK-->>UI: Populate live odds & pool balances
    User->>UI: Input prediction stake & click 'Transmit'
    SDK-->>User: Trigger wallet approval & sign transaction
```

### 4.2 Querying the System AI Agent
1.  User enters the **Cricket Solar System**.
2.  They click the floating holographic orb representing the system's **AI Expert Agent**.
3.  A spatial chat terminal swings open.
4.  User types: *"Will the rain in Mumbai shorten the match?"*
5.  The AI fetches local weather feeds, queries the Bento IPL Moon parameters, and replies: *"Current metrics show a 60% chance of a shortened match. The 'Match Completed' Satellite is trending towards 'NO' with a 72% pool volume."*

---

## 5. Complete Application Architecture

BentoVerse runs as a unified WebGL application where React components act as a floating HUD layered on top of a single, shared Canvas.

```mermaid
graph TB
    subgraph Client [Browser Runtime]
        Three[React Three Fiber Canvas]
        ThreeJS[Three.js Engine]
        Rapier[Rapier WebAssembly Physics]
        Zustand[Zustand OS State Store]
        HUD[React Floating Glass Panels]
    end
    
    subgraph Services [Edge Services]
        NextServer[Next.js Server Actions]
        Gemini[Gemini Flash API]
        BentoSDK[Bento Protocol SDK]
        DB[(PostgreSQL Database)]
    end

    Three --> ThreeJS
    ThreeJS --> Rapier
    HUD <--> Zustand
    Zustand <--> NextServer
    NextServer --> Gemini
    NextServer --> DB
    HUD <--> BentoSDK
```

### 5.1 System Tiers
1.  **3D Presentation Core (R3F & Three.js)**: Governs rendering of the universe, planet meshes, orbital lines, and physics-based satellites.
2.  **Holographic HUD Layer (TailwindCSS / CSS Variables)**: A reactive glass layer rendering coordinate maps, betting slip panels, chat boxes, and AI logs.
3.  **State Engine (Zustand)**: Handles active camera targeting coordinates, user zoom levels, active panel modes, and WebSocket streams.
4.  **Prediction Logic (Bento SDK)**: Connects to the smart contracts, retrieves pool weights, calculates live odds, and handles liquidity interactions.
5.  **AI Engine (Gemini Flash)**: Powering individual sport avatars, parsing odds queries, and generating user prediction summaries.

---

## 6. Folder Structure

```
bentoverse/
├── public/                  # 3D assets & shaders
│   ├── shaders/             # Custom GLSL shaders (nebula sky, glowing atmospheres)
│   ├── models/              # Compressed GLTF models for satellites and hubs
│   └── textures/            # Planet maps, star maps, particle sprites
├── docs/
│   └── BENTOVERSE_SPECIFICATION.md
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── page.tsx         # Universal Spatial viewport (Root UI)
│   │   └── api/
│   │       ├── chat/        # Sport AI agent chat endpoint
│   │       └── colonies/    # Colony generation endpoint
│   ├── components/          # Spatial Components
│   │   ├── space/           # 3D WebGL Objects
│   │   │   ├── Universe.tsx
│   │   │   ├── SolarSystem.tsx
│   │   │   ├── Planet.tsx
│   │   │   ├── Moon.tsx
│   │   │   └── Satellite.tsx
│   │   ├── hud/             # Holographic HUD Panels
│   │   │   ├── HologramHUD.tsx
│   │   │   ├── PredictionSlip.tsx
│   │   │   ├── AgentTerminal.tsx
│   │   │   └── ColonyConsole.tsx
│   │   └── canvas/          # Core Canvas mounting
│   │       └── SpaceViewport.tsx
│   ├── hooks/               # Custom hooks (useBentoSDK, useCameraControls)
│   ├── store/               # Spatial OS Zustand store (useUniverseStore)
│   ├── styles/              # Global colors, typography, glassmorphism
│   │   └── globals.css
│   └── lib/                 # Core utilities
│       ├── bento.ts         # Bento SDK interface wrappers
│       ├── gemini.ts        # Gemini API connector
│       └── utils.ts         # WebGL coordinate projections
├── prisma/
│   └── schema.prisma
└── package.json
```

---

## 7. Component Hierarchy

```
SpaceViewport (WebGL Canvas Wrapper)
├── SharedRenderScene (Three.js WebGL scene)
│   ├── UniverseContainer (Renders current viewport coordinate level)
│   │   ├── StarFieldBackground (Dynamic particle fields)
│   │   ├── SolarSystemNode (Mesh representing sport, displays AI hologram node)
│   │   ├── PlanetNode (Mesh representing tournament, orbital grid loops)
│   │   ├── MoonNode (Mesh representing match, physics properties)
│   │   └── SatelliteNode (Mesh representing market, interactable)
│   └── CameraController (Glides camera target, manages position animations)
└── FloatingHUDOverlay (Layered 2D interactive UI)
    ├── TargetHUD (Displays current targeting vectors and location coordinates)
    ├── InteractiveSidePanel [Toggles based on selection]
    │   ├── PredictionSlipPanel (Pool inputs, Bento SDK buy action, odds feedback)
    │   ├── AgentChatPanel (Holographic terminal logging AI responses)
    │   └── ColonyPanel (Multiplayer feeds, Chat, Leaderboards)
    └── ConstellationMapOverlay (Toggled map displaying historical predictions)
```

---

## 8. Database Schema

For colonies, user profiles, and chat history.

```prisma
// prisma/schema.prisma

datasource db {
  provider = "sqlite" // Set to SQLite for instant local hackathon runs
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Profile {
  id              String           @id @default(uuid())
  walletAddress   String           @unique
  username        String           @unique
  reputationScore Int              @default(100)
  createdAt       DateTime         @default(now())
  predictions     PredictionRecord[]
  colonies        ColonyMember[]
}

model PredictionRecord {
  id            String   @id @default(uuid())
  profileId     String
  profile       Profile  @relation(fields: [profileId], references: [id], onDelete: Cascade)
  marketAddress String   // Bento SDK market contract address
  sport         String
  tournament    String
  matchName     String
  marketName    String
  betType       String   // e.g. "YES", "NO"
  amountStaked  Float
  payout        Float?
  status        String   // "ACTIVE", "WON", "LOST"
  createdAt     DateTime @default(now())
}

model Colony {
  id          String         @id @default(uuid())
  name        String
  planetSeed  String         // Seed used to generate the 3D planet texture
  creatorId   String
  createdAt   DateTime       @default(now())
  members     ColonyMember[]
  chats       ColonyChat[]
}

model ColonyMember {
  id        String   @id @default(uuid())
  colonyId  String
  colony    Colony   @relation(fields: [colonyId], references: [id], onDelete: Cascade)
  profileId String
  profile   Profile  @relation(fields: [profileId], references: [id], onDelete: Cascade)
  joinedAt  DateTime @default(now())
}

model ColonyChat {
  id        String   @id @default(uuid())
  colonyId  String
  colony    Colony   @relation(fields: [colonyId], references: [id], onDelete: Cascade)
  sender    String   // Username of the sender
  message   String
  createdAt DateTime @default(now())
}
```

---

## 9. AI Architecture

The AI is structured as a series of system experts bound to specific sports solar systems.

```mermaid
graph TD
    UserQuery[User Query in Cricket System] --> Router[AI Agent Manager]
    Router --> CricketExpert[Gemini model customized with Cricket parameters]
    BentoData[Bento SDK Odds Data] --> CricketExpert
    SportsFeed[Live Weather & Pitch API] --> CricketExpert
    UserHistory[User's Prediction Records] --> CricketExpert
    CricketExpert --> Response[Generated AI Analysis & Interactive Recommendations]
```

### 9.1 The Prompt Architecture
To supply high accuracy, the query route pulls live statistics from the Bento SDK and appends them to the Gemini chat prompt:
```typescript
const prompt = `
You are the BentoVerse AI Cricket Expert.
You have access to the current prediction market on-chain state:
- Market: IPL Moon (MI vs CSK)
- Winner Satellite Pool: MI (60% volume), CSK (40% volume).
- Live Odds: MI (1.67x), CSK (2.5x).

Analyze the user's sports query in context of these prediction parameters.
User Query: "${userQuery}"
`;
```

---

## 10. Navigation Architecture

Navigation in the Spatial OS works via **Semantic Orbit Traversal**.

```
[Universe View]
   │  (Double-Click Solar System Node)
   ▼
[Solar System - Sport Zoom]
   │  (Double-Click Planet Node)
   ▼
[Planet - Tournament Orbit]
   │  (Double-Click Moon Node)
   ▼
[Moon - Match Detail Focus]
   │  (Click Orbiting Satellite Node)
   ▼
[Satellite - Prediction HUD Overlay]
```

To go back, the user clicks the "Orbit Out" (zoom-out) locator key on the floating HUD, retracting the camera one tier up.

---

## 11. Implementation Roadmap

### 11.1 Phase 1: Spatial Framework (Day 1)
*   Setup Next.js, configure Three.js, React Three Fiber, and `@react-three/drei`.
*   Implement camera controls (smooth target shifting and zooming math).
*   Create procedural space backgrounds (starfield particle systems, nebula shaders).

### 11.2 Phase 2: Cosmological Hierarchies (Days 1-2)
*   Model the planets, moons, and satellites. Set up rotational animations and orbit paths.
*   Implement hover targeting vectors and camera focus paths.
*   Integrate Zustand store to sync active coordinate system with the camera zoom.

### 11.3 Phase 3: Bento SDK & Transaction HUDs (Days 2-3)
*   Import Bento SDK, connect mock/local contract parameters.
*   Build the floating prediction slip terminal (calculating odds from pool balances).
*   Integrate wallet connectivity indicators.

### 11.4 Phase 4: AI Agents, Colonies, & Constellations (Days 3)
*   Hook up the Gemini API route handlers for solar system agents.
*   Develop the Colony creator and chat beacons.
*   Build the Memory Constellation sky renderer using connecting lines between past bet coordinates.

---

## 12. Technical Stack Recommendation

| Layer | Tech Selection | Reason |
| :--- | :--- | :--- |
| **Rendering** | Three.js + React Three Fiber (R3F) | Standard for high-performance 3D in web. Declares components inside React lifecycle. |
| **Physics** | Rapier WASM | Physics logic for colliding prediction satellites and debris. |
| **Shaders** | WebGL GLSL | Shaders for atmospheric glows, star fields, and orbital lines. |
| **Database** | SQLite + Prisma ORM | Simplest database footprint for rapid hackathon deployment, runs locally without setup. |
| **State** | Zustand | Global client state with zero boilerplate, ideal for syncing 3D cameras and React HUDs. |
| **AI** | Google Gemini 1.5 Flash | Fastest latency for interactive sports experts. |

---

## 13. API Integration Plan

### 13.1 Bento Protocol SDK
*   Read active markets and pool amounts.
*   Inject predictions into smart contracts: `bentoSDK.submitPrediction(marketAddress, option, amount)`.

### 13.2 Gemini API (via Vercel AI SDK)
*   Interface for chat terminals. Parses data contextually for individual sport solar systems.

---

## 14. Risk Analysis

### 14.1 WebGL Performance
*   **Risk**: Rendering too many celestial spheres, orbits, and particle starfields will degrade framerates.
*   **Mitigation**: Use instanced rendering for stars, restrict planet segments, and disable rendering of off-screen planetary systems when zoomed into a moon.

### 14.2 Camera Motion Sickness
*   **Risk**: Rapid zoom movements and transitions may induce motion sickness in users.
*   **Mitigation**: Implement exponential easing curves and gentle camera glide timings (1.2 seconds max transition). Provide a "Static Mode" toggle to reduce motion effects.

---

## 15. Future Scope

*   **Astral Marketplace**: Allow users to skin their planets or trade collectible 3D prediction trophies.
*   **Decentralized Autonomous Sports Oracles (DASO)**: On-chain smart contracts feed sport outcomes directly to moons to resolve markets autonomously.
*   **VR Viewport Integration**: Support for WebXR to navigate the prediction cosmos with virtual reality headsets.
