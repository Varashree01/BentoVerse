import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { market } = await req.json();
    if (!market || !market.duelId) {
      return NextResponse.json({ error: "Missing market details" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        summary: "Telemetry link offline.",
        reasoning: "AI engine key missing.",
        confidence: 50,
        liquidity: "Analyzing local pools only.",
        movement: "Stable odds trajectory."
      });
    }

    const prompt = `You are a futuristic sports trading oracle in BentoVerse. Analyze this prediction market:
Title: "${market.betString}"
Description: "${market.description || 'None'}"
Total Volume: ${market.totalBetAmount || 0} tokens
YES Pool USDC: ${market.liquidityBreakdown?.option0?.usdcAmount || 0}
NO Pool USDC: ${market.liquidityBreakdown?.option1?.usdcAmount || 0}

Respond ONLY with a valid JSON object matching this schema. Do not add markdown wraps (such as \`\`\`json) or any pre/post text.
{
  "summary": "Short 1-2 sentence overview of what is being predicted.",
  "reasoning": "Futuristic, data-driven sports analysis explaining why one side might win.",
  "confidence": 75,
  "liquidity": "Insight on pool depth and trading slippage.",
  "movement": "Predicted odds trend in the next orbital period."
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API returned status ${response.status}`);
    }

    const data = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    // Clean reply in case model wraps it in ```json ... ```
    const jsonStr = replyText.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(jsonStr);

    return NextResponse.json(parsed);
  } catch (error: unknown) {
    console.error("AI insights generation error:", error);
    return NextResponse.json({
      summary: "Telemetry analysis failed.",
      reasoning: "AI cognitive link interrupted.",
      confidence: 50,
      liquidity: "Pool depth unstable.",
      movement: "Unable to project trend."
    });
  }
}
