import { NextResponse } from "next/server";

const COINGECKO_IDS = "tether,usd-coin,usds,ethena-usde,dai";

export async function GET() {
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${COINGECKO_IDS}&vs_currencies=usd`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: `Price fetch failed: ${res.status}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json({
      USDT: data.tether?.usd ?? null,
      USDC: data["usd-coin"]?.usd ?? null,
      USDS: data.usds?.usd ?? null,
      USDE: data["ethena-usde"]?.usd ?? null,
      DAI: data.dai?.usd ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load stablecoin prices" },
      { status: 500 }
    );
  }
}
