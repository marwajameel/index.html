"use client";

import { useMemo, useState } from "react";
import { summarizeSolanaTx, type SolanaTxResponse } from "@/lib/solanaTxSummary";

interface Props {
  initialSignature?: string;
  initialJson?: string;
}

function shortKey(value?: string) {
  if (!value) return "—";
  if (value.length <= 12) return value;
  return `${value.slice(0, 6)}...${value.slice(-6)}`;
}

export default function SolanaTxSummaryCard({ initialSignature = "", initialJson = "" }: Props) {
  const [signature, setSignature] = useState(initialSignature);
  const [rawJson, setRawJson] = useState(initialJson);
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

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

  async function handleFetchBySignature() {
    if (!signature.trim()) return;
    setFetching(true);
    setFetchError(null);
    try {
      const res = await fetch("/api/solana-tx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signature: signature.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFetchError(json?.error || "Fetch failed");
        return;
      }
      setRawJson(JSON.stringify(json, null, 2));
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Network error");
    } finally {
      setFetching(false);
    }
  }

  const summary = parsedResult.summary;

  return (
    <section style={{ display: "grid", gap: "12px", padding: "12px", border: "1px solid #333" }}>
      <h3 style={{ margin: 0 }}>Solana Transaction Summary</h3>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <input
          value={signature}
          onChange={(e) => setSignature(e.target.value)}
          placeholder="Solana signature"
          style={{ flex: 1, minWidth: "220px", padding: "8px" }}
        />
        <button type="button" onClick={handleFetchBySignature} disabled={fetching}>
          {fetching ? "Loading..." : "Fetch Tx"}
        </button>
      </div>

      <textarea
        rows={5}
        value={rawJson}
        onChange={(e) => setRawJson(e.target.value)}
        placeholder="Paste getTransaction JSON here..."
        style={{ width: "100%", padding: "8px", fontFamily: "monospace" }}
      />

      {fetchError && <p>Fetch Error: {fetchError}</p>}
      {parsedResult.error && <p>JSON Error: {parsedResult.error}</p>}

      {summary && (
        <div style={{ display: "grid", gap: "12px", fontSize: "14px" }}>
          <div style={{ display: "grid", gap: "4px" }}>
            <div><strong>Status:</strong> {summary.status}</div>
            <div><strong>Signature:</strong> {shortKey(summary.signature)}</div>
            <div><strong>Signer:</strong> {shortKey(summary.signer)}</div>
            <div>
              <strong>Fee:</strong> {summary.feeSol} SOL ({summary.feeLamports} lamports)
            </div>
          </div>

          <div>
            <h4 style={{ margin: "0 0 6px 0" }}>Transfers ({summary.transfers.length})</h4>
            {summary.transfers.length === 0 ? (
              <div>No parsed transfers.</div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #444", padding: "6px" }}>Kind</th>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #444", padding: "6px" }}>From</th>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #444", padding: "6px" }}>To</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #444", padding: "6px" }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.transfers.map((item, idx) => (
                      <tr key={`${item.kind}-${idx}`}>
                        <td style={{ borderBottom: "1px solid #2a2a2a", padding: "6px" }}>{item.kind}</td>
                        <td style={{ borderBottom: "1px solid #2a2a2a", padding: "6px", fontFamily: "monospace" }} title={item.from}>
                          {shortKey(item.from)}
                        </td>
                        <td style={{ borderBottom: "1px solid #2a2a2a", padding: "6px", fontFamily: "monospace" }} title={item.to}>
                          {shortKey(item.to)}
                        </td>
                        <td style={{ borderBottom: "1px solid #2a2a2a", padding: "6px", textAlign: "right" }}>
                          {item.kind === "sol" && item.amountSol != null
                            ? `${item.amountSol} SOL`
                            : item.amountRaw ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            <h4 style={{ margin: "0 0 6px 0" }}>Balance Deltas ({summary.balanceDeltas.length})</h4>
            {summary.balanceDeltas.length === 0 ? (
              <div>No SOL balance changes.</div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #444", padding: "6px" }}>Account</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #444", padding: "6px" }}>Delta (SOL)</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #444", padding: "6px" }}>Lamports</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.balanceDeltas.map((row) => (
                      <tr key={row.pubkey}>
                        <td style={{ borderBottom: "1px solid #2a2a2a", padding: "6px", fontFamily: "monospace" }} title={row.pubkey}>
                          {shortKey(row.pubkey)}
                        </td>
                        <td style={{ borderBottom: "1px solid #2a2a2a", padding: "6px", textAlign: "right" }}>
                          {row.deltaSol > 0 ? `+${row.deltaSol}` : row.deltaSol}
                        </td>
                        <td style={{ borderBottom: "1px solid #2a2a2a", padding: "6px", textAlign: "right" }}>
                          {row.deltaLamports > 0 ? `+${row.deltaLamports}` : row.deltaLamports}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
