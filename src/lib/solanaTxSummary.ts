export interface SolanaAccountKey {
  pubkey: string;
  writable?: boolean;
  signer?: boolean;
}

export interface SolanaParsedInstruction {
  program?: string;
  programId: string;
  parsed?: {
    type?: string;
    info?: Record<string, unknown>;
  };
}

export interface SolanaTxResponse {
  transaction?: {
    signatures?: string[];
    message?: {
      accountKeys?: SolanaAccountKey[];
      recentBlockhash?: string;
      instructions?: SolanaParsedInstruction[];
    };
  };
  meta?: {
    err?: unknown;
    fee?: number;
    preBalances?: number[];
    postBalances?: number[];
  };
}

export interface SolanaTransferItem {
  kind: "sol" | "spl" | "unwrapLamports";
  from?: string;
  to?: string;
  amountRaw?: string;
  amountSol?: number;
}

export interface SolanaTxSummary {
  signature: string;
  status: "ok" | "error";
  feeLamports: number;
  feeSol: number;
  signer?: string;
  recentBlockhash?: string;
  transfers: SolanaTransferItem[];
  balanceDeltas: Array<{
    pubkey: string;
    deltaLamports: number;
    deltaSol: number;
  }>;
}

const LAMPORTS_PER_SOL = 1_000_000_000;

export function summarizeSolanaTx(payload: SolanaTxResponse): SolanaTxSummary {
  const tx = payload.transaction;
  const msg = tx?.message;
  const meta = payload.meta;
  const keys = msg?.accountKeys ?? [];

  const transfers: SolanaTransferItem[] = [];
  for (const ix of msg?.instructions ?? []) {
    const type = ix.parsed?.type;
    const info = ix.parsed?.info ?? {};

    if (ix.program === "system" && type === "transfer") {
      const lamports = Number(info.lamports ?? 0);
      transfers.push({
        kind: "sol",
        from: typeof info.source === "string" ? info.source : undefined,
        to: typeof info.destination === "string" ? info.destination : undefined,
        amountRaw: String(lamports),
        amountSol: lamports / LAMPORTS_PER_SOL,
      });
    } else if (ix.program === "spl-token" && type === "transfer") {
      transfers.push({
        kind: "spl",
        from: typeof info.source === "string" ? info
git add src/lib/solanaTxSummary.ts && git commit -m "Add Solana transaction summary helper" && git push
mkdir -p src/lib && cat << 'EOF' > src/lib/solanaTxSummary.ts
export interface SolanaAccountKey {
  pubkey: string;
  writable?: boolean;
  signer?: boolean;
}

export interface SolanaParsedInstruction {
  program?: string;
  programId: string;
  parsed?: {
    type?: string;
    info?: Record<string, unknown>;
  };
}

export interface SolanaTxResponse {
  transaction?: {
    signatures?: string[];
    message?: {
      accountKeys?: SolanaAccountKey[];
      recentBlockhash?: string;
      instructions?: SolanaParsedInstruction[];
    };
  };
  meta?: {
    err?: unknown;
    fee?: number;
    preBalances?: number[];
    postBalances?: number[];
  };
}

export interface SolanaTransferItem {
  kind: "sol" | "spl" | "unwrapLamports";
  from?: string;
  to?: string;
  amountRaw?: string;
  amountSol?: number;
}

export interface SolanaTxSummary {
  signature: string;
  status: "ok" | "error";
  feeLamports: number;
  feeSol: number;
  signer?: string;
  recentBlockhash?: string;
  transfers: SolanaTransferItem[];
  balanceDeltas: Array<{
    pubkey: string;
    deltaLamports: number;
    deltaSol: number;
  }>;
}

const LAMPORTS_PER_SOL = 1_000_000_000;

export function summarizeSolanaTx(payload: SolanaTxResponse): SolanaTxSummary {
  const tx = payload.transaction;
  const msg = tx?.message;
  const meta = payload.meta;
  const keys = msg?.accountKeys ?? [];

  const transfers: SolanaTransferItem[] = [];
  for (const ix of msg?.instructions ?? []) {
    const type = ix.parsed?.type;
    const info = ix.parsed?.info ?? {};

    if (ix.program === "system" && type === "transfer") {
      const lamports = Number(info.lamports ?? 0);
      transfers.push({
        kind: "sol",
        from: typeof info.source === "string" ? info.source : undefined,
        to: typeof info.destination === "string" ? info.destination : undefined,
        amountRaw: String(lamports),
        amountSol: lamports / LAMPORTS_PER_SOL,
      });
    } else if (ix.program === "spl-token" && type === "transfer") {
      transfers.push({
        kind: "spl",
        from: typeof info.source === "string" ? info.source : undefined,
        to: typeof info.destination === "string" ? info.destination : undefined,
        amountRaw: info.amount != null ? String(info.amount) : undefined,
      });
    } else if (ix.program === "spl-token" && type === "unwrapLamports") {
      transfers.push({
        kind: "unwrapLamports",
        from: typeof info.source === "string" ? info.source : undefined,
        to: typeof info.destination === "string" ? info.destination : undefined,
      });
    }
  }

  const pre = meta?.preBalances ?? [];
  const post = meta?.postBalances ?? [];
  const balanceDeltas = keys
    .map((key, idx) => {
      const deltaLamports = (post[idx] ?? 0) - (pre[idx] ?? 0);
      return {
        pubkey: key.pubkey,
        deltaLamports,
        deltaSol: deltaLamports / LAMPORTS_PER_SOL,
      };
    })
    .filter((item) => item.deltaLamports !== 0);

  const feeLamports = meta?.fee ?? 0;

  return {
    signature: tx?.signatures?.[0] ?? "",
    status: meta?.err == null ? "ok" : "error",
    feeLamports,
    feeSol: feeLamports / LAMPORTS_PER_SOL,
    signer: keys.find((k) => k.signer)?.pubkey,
    recentBlockhash: msg?.recentBlockhash,
    transfers,
    balanceDeltas,
  };
}
