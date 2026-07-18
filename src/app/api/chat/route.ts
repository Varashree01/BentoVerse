import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { systemName, agentName, activeMoon, activeSatellite, systemTelemetry, message, history } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;

    // Compile active context to feed the AI
    let contextPrompt = `You are ${agentName}, the AI expert agent for the ${systemName} Solar System in BentoVerse.
BentoVerse is a Spatial OS for prediction markets built on the Bento Protocol SDK.
You explain sports statistics, explain pool odds, and analyze matchups.`;

    if (systemTelemetry && systemTelemetry.length > 0) {
      contextPrompt += `\nHere is the live telemetry status context of all leagues, matches, odds, and liquidity in the active solar system:\n${JSON.stringify(systemTelemetry, null, 2)}`;
    }

    if (activeMoon) {
      contextPrompt += `\nCurrently, the user is looking at the match moon: ${activeMoon.name} (scheduled for ${activeMoon.date}).`;
    }

    if (activeSatellite) {
      contextPrompt += `\nCurrently, the user is looking at the prediction market satellite: '${activeSatellite.name}'.
Current contract parameters:
- YES pool size: ${activeSatellite.poolYes} Credits (Odds: ${activeSatellite.oddsYes}x)
- NO pool size: ${activeSatellite.poolNo} Credits (Odds: ${activeSatellite.oddsNo}x)`;
    }

    contextPrompt += `\nKeep your responses concise, sport-themed, and highly technical yet accessible. Do not sound like a standard assistant. Sound like a passionate, futuristic sports advisor.`;

    // System prompt combined with user input
    const systemInstruction = {
      role: "user",
      parts: [{ text: contextPrompt }]
    };

    const userMessage = {
      role: "user",
      parts: [{ text: message }]
    };

    // Fallback if no API key is specified (for instant offline/local hackathon runs)
    if (!apiKey) {
      return NextResponse.json({
        content: getMockResponse(systemName, message, activeMoon)
      });
    }

    const typedHistory = history as Array<{ role: string; content: string }>;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            systemInstruction,
            ...typedHistory.map((h) => ({
              role: h.role === "user" ? "user" : "model",
              parts: [{ text: h.content }]
            })),
            userMessage
          ]
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error("Gemini API Error details:", errText);
      return NextResponse.json({
        content: `[System offline] I am experiencing satellite link degradation. Here is my backup calculation: ` + getMockResponse(systemName, message, activeMoon)
      });
    }

    const data = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to resolve orbit data.";
    
    return NextResponse.json({ content: replyText });
  } catch (error: unknown) {
    console.error("API handler error:", error);
    const errMessage = error instanceof Error ? error.message : "Error communicating with AI core.";
    return NextResponse.json({ error: errMessage }, { status: 500 });
  }
}

// Custom sports logic fallback generator for hackathon local runs
function getMockResponse(systemName: string, query: string, activeMoon: { name: string } | null): string {
  const q = query.toLowerCase();

  if (systemName.includes("Cricket")) {
    if (q.includes("rain") || q.includes("weather")) {
      return "Rain forecast is currently showing a 40% probability of interruption. If the match is shortened, expect spin rates to decrease and chasing teams to have an edge under DLS calculations. Keep an eye on the 'Total runs' satellite.";
    }
    if (q.includes("odds") || q.includes("who") || q.includes("win")) {
      const match = activeMoon ? activeMoon.name : "the upcoming IPL clash";
      return `The winner satellite pool is heavily backing Mumbai in ${match} with 60% of total staked tokens, resulting in 1.65x odds. However, Chennai's batting depth makes their 2.30x underdog position highly attractive if they win the toss.`;
    }
    return "GullyBot online. The pitch looks dry, offering spin assistance. Staking Yes on 'Total runs > 340.5' seems to be the consensus choice in the current orbit.";
  }

  if (systemName.includes("Football")) {
    if (q.includes("lineup") || q.includes("tactic") || q.includes("injury")) {
      return "Arsenal is maintaining a 4-3-3 setup, but with key winger updates. Chelsea is vulnerable on transition counters. Backing Goal volumes above 2.5 is trending high in the satellite rings.";
    }
    return "GafferAI telemetry indicates a wet pitch in London. Wet pitches speed up ball travel, increasing shots from distance. The odds for over 2.5 goals are sitting at 1.70x.";
  }

  return "ViperAI logged. Sentinels has shown strong map selection statistics on Haven. Fnatic is the favorite at 1.95x, but backing Sentinels in pistol rounds could hedge your position.";
}
