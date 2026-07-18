import { NextResponse } from "next/server";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";

/**
 * GET /api/bento/markets
 *
 * Fetches ALL live duels from Bento by paginating through every page
 * using the official sdk.public.duels.list() method.
 *
 * Returns: { duels: unknown[], total: number, fetchedAt: string }
 */
export async function GET() {
  try {
    const baseUrl = process.env.BENTO_URL;
    const apiKey = process.env.BENTO_API_KEY;

    if (!baseUrl || !apiKey) {
      return NextResponse.json({ error: "Bento API not configured", duels: [], total: 0, fetchedAt: new Date().toISOString() }, { status: 500 });
    }

    const sdk = createBentoSdk({
      baseUrl,
      headers: { "x-builder-api-key": apiKey },
      auth: walletAuthProvider(() => ({})),
    });

    // Fetch all pages until pagination ends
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
  } catch (error: unknown) {
    console.error("Bento markets route error:", error);
    const errMessage = error instanceof Error ? error.message : "Failed to fetch markets";
    return NextResponse.json({ error: errMessage, duels: [], total: 0, fetchedAt: new Date().toISOString() }, { status: 500 });
  }
}
