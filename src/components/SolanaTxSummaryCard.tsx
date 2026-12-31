"use client";

import { useMemo, useState } from "react";
import { summarizeSolanaTx, type SolanaTxResponse } from "@/lib/solanaTxSummary";

interface Props {
  initialJson?: string;
}

export default function SolanaTxSummaryCard({ initialJson = "" }: Props) {
  const [rawJson, setRawJson] = useState(initialJson);

  const parsedResult = useMemo(() => {
    if (!rawJson.trim()) return { summary: null, error: null };
    try {
      const data = JSON.parse(rawJson) as SolanaTxResponse;
      return { summary: summarizeSolanaTx(data), error: null };
    } catch (err) {
      return {
        summary: null,
        error: err instanceof Error ? err.message : "Invalid JSON",
      };
    }
  }, [rawJson]);

  return (
    <section style={{ display: "grid", gap: "12px", padding: "12px", border: "1px solid #333" }}>
      <h3 style={{ margin: 0 }}>Solana Transaction Summary</h3>
      <textarea
        rows={5}
        value={rawJson}
        onChange={(e) => setRawJson(e.target.value)}
        placeholder="Solana getTransaction JSON یہاں پیسٹ کریں..."
        style={{ width: "100%", padding: "8px", fontFamily: "monospace" }}
      />

      {parsedResult.error && <p>خرابی: {parsedResult.error}</p>}

      {parsedResult.summary && (
        <div style={{ display: "grid", gap: "6px", fontSize: "14px" }}>
          <div><strong>Status:</strong> {parsedResult.summary.status}</div>
          <div><strong>Signature:</strong> {parsedResult.summary.signature || "—"}</div>
          <div><strong>Signer:</strong> {parsedResult.summary.signer || "—"}</div>
          <div>
            <strong>Fee:</strong> {parsedResult.summary.feeSol} SOL ({parsedResult.summary.feeLamports} lamports)
          </div>
          <div><strong>Transfers:</strong> {parsedResult.summary.transfers.length}</div>
          <div><strong>Balance Deltas:</strong> {parsedResult.summary.balanceDeltas.length}</div>
        </div>
      )}
    </section>
  );
}
