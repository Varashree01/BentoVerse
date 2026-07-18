import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { market } = await req.json();
    if (!market || !(market.duelId || market.id)) {
      return NextResponse.json({ error: "Missing market details" }, { status: 400 });
    }

    const yesPool = Number(market.poolYes ?? market.liquidityBreakdown?.option0?.usdcAmount ?? 0);
    const noPool = Number(market.poolNo ?? market.liquidityBreakdown?.option1?.usdcAmount ?? 0);
    const totalPool = yesPool + noPool;
    const yesShare = totalPool > 0 ? Math.round((yesPool / totalPool) * 100) : 0;

    return NextResponse.json({
      summary: `Live Bento market: ${market.name ?? market.betString}.`,
      reasoning: totalPool > 0
        ? `Current live liquidity is ${yesPool} on YES and ${noPool} on NO.`
        : "Bento currently reports no liquidity for this market.",
      confidence: yesShare,
      liquidity: `Live combined liquidity: ${totalPool}.`,
      movement: "No official odds-history stream is available in this view."
    });
  } catch (error: unknown) {
    console.error("AI insights generation error:", error);
    return NextResponse.json({ error: "Unable to read live market telemetry." }, { status: 500 });
  }
}
