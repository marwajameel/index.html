"use client";

import { useEffect, useState } from "react";
import type { Address } from "viem";
import WalletSwitcher from "@/components/WalletSwitcher";
import StablecoinTrackerTable from "@/components/StablecoinTrackerTable";
import SolanaTxSummaryCard from "@/components/SolanaTxSummaryCard";

const STORAGE_KEY = "jamil_wallet_accounts_v1";
const DEFAULT_WALLET = "0xcBcA630521176E76D8a5F55F78703B92336A1411" as Address;

export default function HomePage() {
  const [accounts, setAccounts] = useState<Address[]>([DEFAULT_WALLET]);
  const [activeAccount, setActiveAccount] = useState<Address>(DEFAULT_WALLET);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Address[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setAccounts(parsed);
        setActiveAccount(parsed[0]);
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  function handleAddWallet(addr: Address) {
    setAccounts((prev) => {
      if (prev.some((item) => item.toLowerCase() === addr.toLowerCase())) {
        return prev;
      }
      const next = [...prev, addr];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }

  return (
    <main style={{ display: "grid", gap: "20px", padding: "16px", maxWidth: "960px", margin: "0 auto" }}>
      <h1 style={{ margin: 0 }}>Multi-Chain Dashboard</h1>

      <WalletSwitcher
        accounts={accounts}
        activeAccount={activeAccount}
        onSelect={setActiveAccount}
        onAdd={handleAddWallet}
      />

      <StablecoinTrackerTable account={activeAccount} />

      <SolanaTxSummaryCard />
    </main>
  );
}
