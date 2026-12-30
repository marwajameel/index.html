import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const NETWORK_HOSTS: Record<string, string> = {
  "base-mainnet": "https://base-mainnet.g.alchemy.com/nft/v3",
  "eth-mainnet": "https://eth-mainnet.g.alchemy.com/nft/v3",
};

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

export async function GET(req: NextRequest) {
  const apiKey = process.env.ALCHEMY_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ALCHEMY_API_KEY is not configured" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(req.url);
  const networkKey = (searchParams.get("network") || "base-mainnet").toLowerCase();
  const host = NETWORK_HOSTS[networkKey];

  if (!host) {
    return NextResponse.json(
      { error: "Unsupported network. Use base-mainnet or eth-mainnet" },
      { status: 400 }
    );
  }

  const fallbackOwner =
    process.env.ALLOWED_PAY_TO || "0xcbca630521176e76d8a5f55f78703b92336a1411";
  const owner = (searchParams.get("owner") || fallbackOwner).trim();
  const pageSize = Math.min(
    Math.max(Number(searchParams.get("pageSize") || "10") || 10, 1),
    50
  );

  const isValidOwner = ADDRESS_RE.test(owner) || owner.endsWith(".eth");
  if (!isValidOwner) {
    return NextResponse.json({ error: "Invalid owner address" }, { status: 400 });
  }

  const baseURL = `${host}/${apiKey}`;

  try {
    const res = await fetch(
      `${baseURL}/getNFTsForOwner?owner=${encodeURIComponent(owner)}&pageSize=${pageSize}&withMetadata=true`,
      { cache: "no-store" }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: `Alchemy NFT API error: ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    const ownedNfts = Array.isArray(data?.ownedNfts) ? data.ownedNfts : [];

    const items = ownedNfts.map((nft: Record<string, unknown>) => {
      const contract = (nft.contract || {}) as Record<string, unknown>;
      const image = (nft.image || {}) as Record<string, unknown>;
      return {
        contractAddress: contract.address ?? null,
        collectionName: contract.name ?? null,
        tokenId: nft.tokenId ?? null,
        tokenType: nft.tokenType ?? null,
        name: nft.name ?? contract.name ?? null,
        imageUrl: image.cachedUrl || image.thumbnailUrl || image.originalUrl || null,
      };
    });

    return NextResponse.json({
      ok: true,
      network: networkKey,
      owner,
      totalCount: data?.totalCount ?? items.length,
      items,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch NFTs" },
      { status: 502 }
    );
  }
}
