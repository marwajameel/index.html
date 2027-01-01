"use client";

import { useState } from "react";

export default function GMGNLinkCard({ defaultAddress = "" }) {
  const [address, setAddress] = useState(defaultAddress);
  const cleanAddr = address.trim();

  const solUrl = cleanAddr
    ? `https://gmgn.ai/sol/address/${encodeURIComponent(cleanAddr)}`
    : "https://gmgn.ai/sol";

  const baseUrl = cleanAddr
    ? `https://gmgn.ai/base/address/${encodeURIComponent(cleanAddr)}`
    : "https://gmgn.ai/base";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">GMGN Tracker</h3>
          <p className="mt-1 text-xs text-slate-600">
            Solana یا Base (EVM) ایڈریس دے کر GMGN پر نئے ٹیب میں کھولیں۔
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={solUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Solana پر کھولیں
          </a>

          <a
            href={baseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-blue-600 px-3 py
import GMGNLinkCard from "@/components/GMGNLinkCard";

// <main> کے اندر:
<GMGNLinkCard defaultAddress={activeAccount ?? ""} />
npm run build
git add src/components/GMGNLinkCard.jsx src/app/page.tsx
git commit -m "Add Solana and Base quick links to GMGNLinkCard"
git push

cd ~/jamil-wallet-app
mkdir -p src/components
cat << 'EOF' > src/components/GMGNLinkCard.jsx
"use client";
import { useState } from "react";

export default function GMGNLinkCard({ defaultAddress = "" }) {
  const [address, setAddress] = useState(defaultAddress);
  const cleanAddr = address.trim();
  const solUrl = cleanAddr
    ? `https://gmgn.ai/sol/address/${encodeURIComponent(cleanAddr)}`
    : "https://gmgn.ai/sol";
  const baseUrl = cleanAddr
    ? `https://gmgn.ai/base/address/${encodeURIComponent(cleanAddr)}`
    : "https://gmgn.ai/base";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">GMGN Tracker</h3>
          <p className="mt-1 text-xs text-slate-600">
            Open address on GMGN in a new tab.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={solUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white">
            Solana
          </a>
          <a href={baseUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white">
            Base
          </a>
        </div>
      </div>
      <input
        type="text"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Solana or 0x Base/EVM address"
        className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
      />
    </div>
  );
}
