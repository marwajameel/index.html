const CACHE_TTL_MS = 45_000;
const cache = new Map();

const ALLOWED_TARGETS = {
  base_watch: { chain: "base", address: "0x434840423Fc4E76a76a536C94B0EF30C65Ce242a", label: "BASE_WATCH" },
  base_swap_test: {
    chain: "base",
    txHash: "0x9e3ac5091c513fb8921fb9f2f40c785fd9b7e91b0c374920bf077aa7a51a52a1",
    label: "BASE_SWAP_TEST",
  },
  solana_trading: { chain: "solana", address: "8Qvk...L7ec", label: "SOL_TRADING" },
};

export async function GET(req) {
  const apiKey = process.env.CABALSPY_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Missing CABALSPY_API_KEY" }, { status: 500 });
  }

  const { searchParams } = new URL(req.url);
  const key = searchParams.get("target") || "base_watch";
  const target = ALLOWED_TARGETS[key];
  if (!target) {
    return Response.json({ error: "Invalid target" }, { status: 400 });
  }

  const cached = cache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return Response.json({ cached: true, target, data: cached.data });
  }

  const endpoint =
    target.chain === "base"
      ? `https://api.cabalspy.xyz/v1/base/address/${target.address}`
      : `https://api.cabalspy.xyz/v1/solana/address/${target.address}`;

  const res = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    return Response.json({ error: "Upstream CabalSpy error", status: res.status }, { status: 502 });
  }

  const data = await res.json();
  cache.set(key, { ts: Date.now(), data });
  return Response.json({ cached: false, target, data });
}
