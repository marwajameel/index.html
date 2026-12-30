export function parseSolanaWebhook(payload) {
  const network = payload?.event?.network;
  const slot = payload?.event?.slot;

  const rawTxList = Array.isArray(payload?.event?.transaction)
    ? payload.event.transaction
    : payload?.event?.transaction
      ? [payload.event.transaction]
      : [];

  return rawTxList.map((entry) => {
    const outerSig = entry?.signature ?? null;
    const txObj = Array.isArray(entry?.transaction) ? entry.transaction[0] : entry?.transaction;
    const innerSig = txObj?.signatures?.[0] ?? null;
    const meta = Array.isArray(entry?.meta) ? entry.meta[0] : entry?.meta;
    const msg = Array.isArray(txObj?.message) ? txObj.message[0] : txObj?.message;

    const accounts = msg?.account_keys ?? [];
    const pre = meta?.pre_balances ?? [];
    const post = meta?.post_balances ?? [];
    const fee = meta?.fee ?? 0;

    const isError = Boolean(meta?.err);
    const solDeltaLamports = pre.length && post.length ? (post[0] - pre[0]) : 0;
    const hasTransferActivity = Math.abs(solDeltaLamports + fee) > 0;

    return {
      network,
      slot,
      outerSig,
      innerSig,
      signatureMismatch: Boolean(outerSig && innerSig && outerSig !== innerSig),
      primaryAccount: accounts[0] ?? null,
      feeLamports: fee,
      solDeltaLamports,
      isError,
      classification: isError
        ? "failed"
        : hasTransferActivity
          ? "balance_change"
          : "fee_only_or_noop"
    };
  });
}
