import { NextRequest, NextResponse } from "next/server";

const BASE_CHAIN_CAIP2 = "eip155:8453";
const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913".toLowerCase();
const DEFAULT_PAY_TO = "0xcbca630521176e76d8a5f55f78703b92336a1411".toLowerCase();
const EVM_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;

type BatchSettlementBody = {
  scheme?: string;
  network?: string;
  amount?: string;
  asset?: string;
  payTo?: string;
};

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.AGENTPAY_WEBHOOK_SECRET;
  const authHeader =
    req.headers.get("authorization") || req.headers.get("x-api-key");

  const isAuthorized =
    Boolean(expectedSecret) &&
    (authHeader === `Bearer ${expectedSecret}` || authHeader === expectedSecret);

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: BatchSettlementBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const { scheme, network, amount, asset, payTo } = body;

  if (scheme !== "batch-settlement") {
    return NextResponse.json({ error: "Unsupported scheme" }, { status: 400 });
  }

  if (network !== BASE_CHAIN_CAIP2) {
    return NextResponse.json(
      { error: "Unsupported network; expected eip155:8453" },
      { status: 400 }
    );
  }

  if (!asset || !EVM_ADDRESS_REGEX.test(asset) || asset.toLowerCase() !== BASE_USDC) {
    return NextResponse.json(
      { error: "Invalid or unsupported Base USDC asset address" },
      { status: 400 }
    );
  }

  const allowedPayTo = (process.env.ALLOWED_PAY_TO || DEFAULT_PAY_TO).toLowerCase();
  if (!payTo || !EVM_ADDRESS_REGEX.test(payTo) || payTo.toLowerCase() !== allowedPayTo) {
    return NextResponse.json(
      { error: "payTo address is not allowlisted" },
      { status: 400 }
    );
  }

  if (!amount || !/^\d+(\.\d+)?$/.test(amount) || Number(amount) <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    status: "queued",
    settlement: {
      scheme,
      network,
      amount,
      asset,
      payTo: allowedPayTo,
    },
  });
}
