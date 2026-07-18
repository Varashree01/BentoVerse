import { NextResponse } from "next/server";
import { createBentoSdk, walletAuthProvider } from "@bento.fun/sdk";

/**
 * GET /api/bento/portfolio
 *
 * Fetches user portfolio using the official SDK.
 * Requires Authorization: Bearer <JWT> and ?address=<managedAddress> query param.
 */
export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "Missing authorization token" }, { status: 401 });
    }
    const token = authHeader.replace("Bearer ", "").trim();

    const url = new URL(req.url);
    const address = url.searchParams.get("address") ?? "";

    const baseUrl = process.env.BENTO_URL;
    const apiKey = process.env.BENTO_API_KEY;

    if (!baseUrl || !apiKey) {
      return NextResponse.json({ error: "Bento API not configured" }, { status: 500 });
    }

    const sdk = createBentoSdk({
      baseUrl,
      headers: { "x-builder-api-key": apiKey },
      auth: walletAuthProvider(() => ({ Authorization: `Bearer ${token}` })),
    });

    // Official SDK methods with correct argument signatures:
    // getAccountDetails(body: JsonRecord) → requires a body object
    // getPositions(address: string, query?) → requires the wallet address
    const [accountDetails, positions] = await Promise.all([
      sdk.user.portfolio.getAccountDetails({}),
      sdk.user.portfolio.getPositions(address),
    ]);

    return NextResponse.json({ accountDetails, positions });
  } catch (error: unknown) {
    console.error("Bento portfolio route error:", error);
    const errMessage = error instanceof Error ? error.message : "Failed to fetch portfolio";
    return NextResponse.json({ error: errMessage }, { status: 500 });
  }
}
