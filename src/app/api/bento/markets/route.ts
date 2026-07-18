import { NextResponse } from "next/server";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";

export async function GET() {
  try {
    const baseUrl = process.env.BENTO_URL;
    const apiKey = process.env.BENTO_API_KEY;

    console.log("========== BENTO DEBUG ==========");
    console.log("BENTO_URL:", baseUrl);
    console.log("API KEY EXISTS:", !!apiKey);

    if (!baseUrl || !apiKey) {
      return NextResponse.json(
        {
          error: "Missing environment variables",
          baseUrl,
          apiKeyExists: !!apiKey,
        },
        { status: 500 }
      );
    }

    console.log("Creating SDK...");

    const sdk = createBentoSdk({
      baseUrl,
      headers: {
        "x-builder-api-key": apiKey,
      },
      auth: walletAuthProvider(() => ({})),
    });

    console.log("SDK CREATED");

    console.log("Calling sdk.public.duels.list()...");

    const response = await sdk.public.duels.list({
      page: 1,
      limit: 5,
    });

    console.log("SUCCESS");
    console.dir(response, { depth: null });

    return NextResponse.json(response);
  } catch (err: any) {
    console.error("============== ERROR ==============");
    console.error(err);

    if (err?.cause) {
      console.error("CAUSE:");
      console.error(err.cause);
    }

    console.error("STACK:");
    console.error(err?.stack);

    return NextResponse.json(
      {
        error: err?.message,
        cause: String(err?.cause),
        stack: err?.stack,
      },
      { status: 500 }
    );
  }
}