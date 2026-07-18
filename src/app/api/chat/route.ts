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

    // Never fabricate sports analysis when live-model access is unavailable.
    if (!apiKey) {
      return NextResponse.json({ error: "AI analysis is not configured." }, { status: 503 });
    }

    const typedHistory = history as Array<{ role: string; content: string }>;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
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
      return NextResponse.json({ error: "AI analysis is temporarily unavailable." }, { status: 502 });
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
