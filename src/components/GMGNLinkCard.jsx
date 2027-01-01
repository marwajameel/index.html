"use client";

import { useState } from "react";

export default function GMGNLinkCard({ defaultAddress = "" }) {
  const [address, setAddress] = useState(defaultAddress);
  const cleanAddr = address.trim();

  const baseUrl = cleanAddr
    ? `https://gmgn.ai/sol/address/${encodeURIComponent(cleanAddr)}`
    : "https://gmgn.ai";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">GMGN Tracker</h3>
          <p className="mt-1 text-xs text-slate-600">
            والٹ یا ٹوکن ایڈریس دے کر GMGN پر نئے ٹیب میں کھولیں۔
          </p>
        </div>

        <a
          href={baseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          GMGN کھولیں
        </a>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Solana والٹ یا ٹوکن ایڈریس (اختیاری)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
      </div>

      <p className="mt-2 text-xs text-amber-700">
        نوٹ: ایڈریس بار میں gmgn.ai کی تصدیق کریں؛ پرائیویٹ کی یا سیڈ فریز کہیں نہ ڈالیں۔
      </p>
    </div>
  );
}
