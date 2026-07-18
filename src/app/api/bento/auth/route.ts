import { NextResponse } from "next/server";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";

export async function POST(req: Request) {
  try {
    const { address, signature, timestamp } = await req.json();
    if (!address || !signature || !timestamp) {
      return NextResponse.json({ error: "Missing authentication parameters" }, { status: 400 });
    }

    const baseUrl = process.env.BENTO_URL;
    const apiKey = process.env.BENTO_API_KEY;

    if (!baseUrl || !apiKey) {
      return NextResponse.json({ error: "Bento API not configured" }, { status: 500 });
    }

    // Official SDK construction: builder API key goes in headers per BentoSdkConfig
    const sdk = createBentoSdk({
      baseUrl,
      headers: { "x-builder-api-key": apiKey },
      auth: walletAuthProvider(() => ({})),
    });

    // Try eoaLogin first; if wallet doesn't exist, register it
    let res = await sdk.public.auth.eoaLogin({ address, signature, timestamp });

    if (!res.exists) {
      const username = `pilot_${address.slice(2, 8).toLowerCase()}`;
      res = await sdk.public.auth.eoaRegister({
        address,
        signature,
        timestamp,
        username,
      });
    }

    return NextResponse.json({
      success: true,
      token: res.token,
      user: res.user,
    });
  } catch (error: unknown) {
    console.error("Bento auth route error:", error);
    const errMessage = error instanceof Error ? error.message : "Authentication failed";
    return NextResponse.json({ error: errMessage }, { status: 500 });
  }
}
