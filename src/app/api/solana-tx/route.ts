import { NextRequest, NextResponse } from "next/server";

const DEFAULT_RPC = "https://api.mainnet-beta.solana.com";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const signature = typeof body?.signature === "string" ? body.signature.trim() : "";

    if (!signature) {
      return NextResponse.json({ error: "Signature is required" }, { status: 400 });
    }

    const rpcUrl = process.env.SOLANA_RPC_URL || process.env.NEXT_PUBLIC_SOLANA_RPC_URL || DEFAULT_RPC;

    const rpcRes = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getTransaction",
        params: [
          signature,
          {
            encoding: "jsonParsed",
            maxSupportedTransactionVersion: 0,
            commitment: "confirmed",
          },
        ],
      }),
    });

    if (!rpcRes.ok) {
      return NextResponse.json({ error: `RPC error: ${rpcRes.status}` }, { status: 502 });
    }

    const data = await rpcRes.json();
    if (data?.error) {
      return NextResponse.json({ error: data.error.message || "RPC returned error" }, { status: 400 });
    }
    if (!data?.result) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    return NextResponse.json(data.result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch transaction" },
      { status: 500 }
    );
  }
}
