"use client";

import { useEffect, useState } from "react";
import type { Address } from "viem";
import { isAddress } from "viem";

interface Props {
  accounts: Address[];
  activeAccount: Address;
  onSelect: (addr: Address) => void;
  onAdd: (addr: Address) => void;
}

export default function WalletSwitcher({ accounts, activeAccount, onSelect, onAdd }: Props) {
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [activeAccount]);

  function handleAdd() {
    const trimmed = input.trim();
    if (!isAddress(trimmed)) {
      setError("Valid EVM address required");
      return;
    }
    onAdd(trimmed as Address);
    onSelect(trimmed as Address);
    setInput("");
  }

  return (
    <section style={{ display: "grid", gap: "8px", padding: "12px", border: "1px solid #333" }}>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
        <strong>Wallets:</strong>
        {accounts.map((addr) => (
          <button
            key={addr}
            type="button"
            onClick={() => onSelect(addr)}
            style={{
              padding: "6px 10px",
              fontWeight: addr.toLowerCase() === activeAccount.toLowerCase() ? 700 : 400,
            }}
          >
            {addr.slice(0, 6)}...{addr.slice(-4)}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="0x... wallet address"
          style={{ flex: 1, minWidth: "220px", padding: "8px", fontFamily: "monospace" }}
        />
        <button type="button" onClick={handleAdd}>Add Wallet</button>
      </div>
      {error && <p style={{ margin: 0 }}>{error}</p>}
    </section>
  );
}
