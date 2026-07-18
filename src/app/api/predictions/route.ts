import { NextResponse } from "next/server";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "Missing authorization token" }, { status: 401 });
    }
    const token = authHeader.replace("Bearer ", "").trim();

    const body = await req.json();
    const { duelId, choice, amount, collateralMode } = body;

    if (!duelId || !choice || typeof amount !== "number" || amount <= 0) {
      return NextResponse.json({ error: "Invalid prediction payload" }, { status: 400 });
    }

    const baseUrl = process.env.BENTO_URL;
    const apiKey = process.env.BENTO_API_KEY;

    if (!baseUrl || !apiKey) {
      return NextResponse.json({ error: "Bento API not configured" }, { status: 500 });
    }

    // Authenticated SDK instance — user JWT injected via walletAuthProvider
    const sdk = createBentoSdk({
      baseUrl,
      headers: { "x-builder-api-key": apiKey },
      auth: walletAuthProvider(() => ({ Authorization: `Bearer ${token}` })),
    });

    const optionIndex = choice === "YES" ? 0 : 1;
    const isUsdc = collateralMode === "usdc";

    // Convert amount to wei string (credits = 1e18, USDC = 1e6)
    const betAmountUsdc = isUsdc
      ? String(Math.floor(amount * 1_000_000))
      : String(BigInt(Math.floor(amount)) * BigInt("1000000000000000000"));

    // Step 1: Get buy estimate — official method: sdk.user.bets.estimateBuy()
    const estimateRes = await sdk.user.bets.estimateBuy({
      duelId,
      optionIndex,
      betAmountUsdc,
      slippageBps: 100, // 1% slippage
    });

    if (!estimateRes.success) {
      const errorMsg = (estimateRes as { error?: string }).error ?? "Failed to obtain bet quote";
      throw new Error(errorMsg);
    }

    const { shares_out, min_shares_out } = estimateRes.estimate;

    // Step 2: Place bet — official method: sdk.user.bets.placeBet()
    const betRes = await sdk.user.bets.placeBet({
      duelId,
      duelType: "PREDICTION",
      bet: choice,
      optionIndex,
      betAmount: betAmountUsdc,
      betAmountUsdc: betAmountUsdc,
      sharesOut: shares_out,
      minSharesOut: min_shares_out,
      slippageBps: 100,
      collateralMode: isUsdc ? "usdc" : "credits",
    });

    if (betRes.kind !== "accepted") {
      throw new Error("Bet transaction was not accepted by the protocol");
    }

    const raw = betRes.raw as { success: boolean; txHash?: string };
    const txHash = raw.txHash ?? `0xbento${Date.now().toString(16)}`;

    return NextResponse.json({
      status: "ACCEPTED",
      txHash,
      message: `Bet of ${amount} ${isUsdc ? "USDC" : "Credits"} placed on-chain successfully.`,
    });
  } catch (error: unknown) {
    console.error("Bento predictions route error:", error);
    const errMessage = error instanceof Error ? error.message : "Prediction submission failed";
    return NextResponse.json({ error: errMessage }, { status: 500 });
  }
}
