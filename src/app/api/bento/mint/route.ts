import { NextResponse } from "next/server";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";

export async function POST(req: Request) {
  try {
    const { userAddress } = await req.json();
    if (!userAddress) {
      return NextResponse.json({ error: "Missing wallet address" }, { status: 400 });
    }

    const baseUrl = process.env.BENTO_URL;
    const apiKey = process.env.BENTO_API_KEY;

    if (!baseUrl || !apiKey) {
      return NextResponse.json({ error: "Bento API not configured" }, { status: 500 });
    }

    const sdk = createBentoSdk({
      baseUrl,
      headers: { "x-builder-api-key": apiKey },
      auth: walletAuthProvider(() => ({})),
    });

    // Official SDK method: sdk.public.autoMint.mint()
    const data = await sdk.public.autoMint.mint({ userAddress });
    return NextResponse.json(data);
  } catch (error: unknown) {
    console.error("Bento mint route error:", error);
    const errMessage = error instanceof Error ? error.message : "Mint request failed";
    return NextResponse.json({ error: errMessage }, { status: 500 });
  }
}
