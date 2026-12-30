import { NextResponse } from "next/server";
import watchConfig from "../../../config/watchAddresses.json" with { type: "json" };
import { parseSolanaWebhook } from "../../../lib/solanaLogParser.mjs";

const watchedMap = new Map(
  (watchConfig.watchAddresses ?? []).map((item) => [
    item.chain === "evm" ? item.address.toLowerCase() : item.address,
    item,
  ])
);

export async function POST(req) {
  try {
    const payload = await req.json();

    if (payload?.type === "ADDRESS_ACTIVITY" && payload?.event?.network?.startsWith("SOLANA")) {
      const parsed = parseSolanaWebhook(payload).map((tx) => {
        const meta = tx.primaryAccount ? watchedMap.get(tx.primaryAccount) : null;
        return {
          ...tx,
          label: meta?.label ?? null,
          role: meta?.role ?? "unknown",
        };
      });

      const actionable = parsed.filter(
        (tx) => !tx.signatureMismatch && tx.role === "active" && tx.classification !== "failed"
      );

      return NextResponse.json({
        ok: true,
        parsedCount: parsed.length,
        actionableCount: actionable.length,
        events: parsed,
      });
    }

    return NextResponse.json({ ok: true, ignored: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message ?? "Invalid webhook payload" },
      { status: 400 }
    );
  }
}
