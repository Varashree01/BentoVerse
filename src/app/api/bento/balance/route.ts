import { NextResponse } from "next/server";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "Missing authorization token" }, { status: 401 });
    }
    const token = authHeader.replace("Bearer ", "").trim();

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

    // Official method: sdk.user.polymarket.getBalance()
    const balance = await sdk.user.polymarket.getBalance();
    return NextResponse.json(balance);
  } catch (error: unknown) {
    console.error("Bento balance route error:", error);
    const errMessage = error instanceof Error ? error.message : "Failed to fetch balance";
    return NextResponse.json({ error: errMessage }, { status: 500 });
  }
}
