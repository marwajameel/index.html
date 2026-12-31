"use client";

import { useEffect, useState } from "react";
import type { Address } from "viem";
import { getStablecoinBalances } from "@/lib/stablecoinTracker";

type PriceMap = Record<string, number | null>;

interface BalanceRow {
  symbol: string;
  network: "ethereum" | "base";
  address: Address;
  balance: string;
}

interface Props {
  account: Address;
}

export default function StablecoinTrackerTable({ account }: Props) {
  const [rows, setRows] = useState<BalanceRow[]>([]);
  const [prices, setPrices] = useState<PriceMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [balances, priceRes] = await Promise.all([
          getStablecoinBalances(account),
          fetch("/api/stablecoins", { cache: "no-store" }),
        ]);

        const priceData: PriceMap = priceRes.ok ? await priceRes.json() : {};
        if (!active) return;

        setRows(balances);
        setPrices(priceData);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load tracker");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [account]);

  if (loading) return <p>اسٹیبل کوائن بیلنس لوڈ ہو رہے ہیں...</p>;
  if (error) return <p>خرابی: {error}</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "8px" }}>ٹوکن</th>
            <th style={{ textAlign: "left", padding: "8px" }}>نیٹ ورک</th>
            <th style={{ textAlign: "right", padding: "8px" }}>بیلنس</th>
            <th style={{ textAlign: "right", padding: "8px" }}>قیمت (USD)</th>
            <th style={{ textAlign: "right", padding: "8px" }}>تخمینی قدر</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const numericBalance = Number(row.balance);
            const price = prices[row.symbol] ?? null;
            const usdValue =
              price !== null && Number.isFinite(numericBalance)
                ? (numericBalance * price).toFixed(2)
                : "—";

            return (
              <tr key={`${row.network}-${row.address}`}>
                <td style={{ padding: "8px" }}>{row.symbol}</td>
                <td style={{ padding: "8px" }}>{row.network}</td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {numericBalance.toLocaleString(undefined, {
                    maximumFractionDigits: 4,
                  })}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {price !== null ? `$${price.toFixed(4)}` : "—"}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {usdValue !== "—" ? `$${usdValue}` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

ls -la src/components/StablecoinTrackerTable.tsx && git status

git add src/lib/stablecoinTracker.ts src/components/StablecoinTrackerTable.tsx && git commit -m "Add stablecoin tracker and React table component" && git push

tail -n 12 src/components/StablecoinTrackerTable.tsx

git status
git add src/lib/stablecoinTracker.ts src/components/StablecoinTrackerTable.tsx
git commit -m "Add stablecoin tracker and React table component"
git push

node -e 'const fs = require("fs"); const p = "src/components/StablecoinTrackerTable.tsx"; const s = fs.readFileSync(p, "utf8"); const i = s.lastIndexOf("\n}\n"); if (i !== -1) fs.writeFileSync(p, s.slice(0, i + 3));'
npx tsc --noEmit && git status
git add src/lib/stablecoinTracker.ts src/components/StablecoinTrackerTable.tsx
git commit -m "Add stablecoin tracker and React table component"
git push
mkdir -p src/components && cat << 'EOF' > src/components/StablecoinTrackerTable.tsx
"use client";

import { useEffect, useState } from "react";
import type { Address } from "viem";
import { getStablecoinBalances } from "@/lib/stablecoinTracker";

type PriceMap = Record<string, number | null>;

interface BalanceRow {
  symbol: string;
  network: "ethereum" | "base";
  address: Address;
  balance: string;
}

export default function StablecoinTrackerTable({ account }: { account: Address }) {
  const [rows, setRows] = useState<BalanceRow[]>([]);
  const [prices, setPrices] = useState<PriceMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [balances, priceRes] = await Promise.all([
          getStablecoinBalances(account),
          fetch("/api/stablecoins", { cache: "no-store" }),
        ]);
        const priceData: PriceMap = priceRes.ok ? await priceRes.json() : {};
        if (!active) return;
        setRows(balances);
        setPrices(priceData);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load tracker");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [account]);

  if (loading) return <p>اسٹیبل کوائن بیلنس لوڈ ہو رہے ہیں...</p>;
  if (error) return <p>خرابی: {error}</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "8px" }}>ٹوکن</th>
            <th style={{ textAlign: "left", padding: "8px" }}>نیٹ ورک</th>
            <th style={{ textAlign: "right", padding: "8px" }}>بیلنس</th>
            <th style={{ textAlign: "right", padding: "8px" }}>قیمت (USD)</th>
            <th style={{ textAlign: "right", padding: "8px" }}>تخمینی قدر</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const numericBalance = Number(row.balance);
            const price = prices[row.symbol] ?? null;
            const usdValue =
              price !== null && Number.isFinite(numericBalance)
                ? (numericBalance * price).toFixed(2)
                : "—";
            return (
              <tr key={`${row.network}-${row.address}`}>
                <td style={{ padding: "8px" }}>{row.symbol}</td>
                <td style={{ padding: "8px" }}>{row.network}</td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {numericBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {price !== null ? `$${price.toFixed(4)}` : "—"}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {usdValue !== "—" ? `$${usdValue}` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
