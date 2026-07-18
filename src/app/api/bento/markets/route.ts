import { NextResponse } from "next/server";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";

export async function GET() {
  try {
    const baseUrl = process.env.BENTO_URL;
    const apiKey = process.env.BENTO_API_KEY;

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

    const sdk = createBentoSdk({
      baseUrl,
      headers: {
        "x-builder-api-key": apiKey,
      },
      auth: walletAuthProvider(() => ({})),
    });

    const PAGE_SIZE = 100;
    let page = 1;
    let hasMore = true;
    const allDuels: unknown[] = [];

    while (hasMore) {
      const res = await sdk.public.duels.list({ page, limit: PAGE_SIZE });

      if (!res?.data?.length) {
        break;
      }

      allDuels.push(...res.data);

      const pagination = res.pagination;
      if (!pagination?.hasMore) {
        hasMore = false;
      } else {
        page += 1;
      }
    }

    return NextResponse.json({
      duels: allDuels,
      total: allDuels.length,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    console.error("============== ERROR IN GET MARKETS ==============");
    console.error(err);

    const errorInstance = err as Error & { cause?: unknown };

    if (errorInstance?.cause) {
      console.error("CAUSE:");
      console.error(errorInstance.cause);
    }

    return NextResponse.json(
      {
        error: errorInstance?.message || "Failed to fetch markets",
        cause: String(errorInstance?.cause || ""),
      },
      { status: 500 }
    );
  }
}