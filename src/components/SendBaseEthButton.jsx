"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { sendBaseEth } from "@/lib/sendBaseEth";

const BASE_CHAIN_ID_HEX = "0x2105";
const BASE_CHAIN_PARAMS = {
  chainId: BASE_CHAIN_ID_HEX,
  chainName: "Base Mainnet",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://mainnet.base.org"],
  blockExplorerUrls: ["https://basescan.org"],
};

export default function SendBaseEthButton({
  defaultToAddress = "0xcbca630521176e76d8a5f55f78703b92336a1411",
  defaultAmountEth = "0.0005",
}) {
  const [toAddress, setToAddress] = useState(defaultToAddress);
  const [amountEth, setAmountEth] = useState(defaultAmountEth);
  const [status, setStatus] = useState("");
  const [txHash, setTxHash] = useState("");
  const [loading, setLoading] = useState(false);

  async function ensureBaseNetwork(ethereum) {
    const currentChainId = await ethereum.request({ method: "eth_chainId" });
    if (currentChainId?.toLowerCase() === BASE_CHAIN_ID_HEX) return;

    try {
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BASE_CHAIN_ID_HEX }],
      });
    } catch (err) {
      if (err?.code === 4902) {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [BASE_CHAIN_PARAMS],
        });
      } else {
        throw err;
      }
    }
  }

  async function handleSend(e) {
    e.preventDefault();
    setStatus("");
    setTxHash("");

    const trimmedAddress = toAddress.trim();
    const numericAmount = Number(amountEth);

    if (!ethers.isAddress(trimmedAddress)) {
      setStatus("درست EVM ایڈریس درج کریں۔");
      return;
    }
    if (!amountEth || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setStatus("0 سے بڑی ETH مقدار درج کریں۔");
      return;
    }
    if (typeof window === "undefined" || !window.ethereum) {
      setStatus("براؤزر والٹ (window.ethereum) دستیاب نہیں ہے۔");
      return;
    }

    try {
      setLoading(true);
      setStatus("Base نیٹ ورک اور والٹ تصدیق ہو رہی ہے...");
      await ensureBaseNetwork(window.ethereum);

      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();

      setStatus("والٹ میں ٹرانزیکشن منظور کریں...");
      const receipt = await sendBaseEth(signer, trimmedAddress, amountEth.trim());

      const hash = receipt?.hash || receipt?.transactionHash || "";
      setTxHash(hash);
      setStatus("ٹرانزیکشن مکمل ہو گئی۔");
    } catch (err) {
      setStatus(err?.shortMessage || err?.message || "ٹرانزیکشن ناکام ہو گئی۔");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSend} className="space-y-3 rounded-xl border p-4">
      <div>
        <label className="block text-sm font-medium mb-1">
          وصول کنندہ کا ایڈریس (Base)
        </label>
        <input
          type="text"
          value={toAddress}
          onChange={(e) => setToAddress(e.target.value)}
          placeholder="0x..."
          className="w-full rounded-lg border px-3 py-2 text-sm"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">مقدار (ETH)</label>
        <input
          type="text"
          inputMode="decimal"
          value={amountEth}
          onChange={(e) => setAmountEth(e.target.value)}
          placeholder="0.0005"
          className="w-full rounded-lg border px-3 py-2 text-sm"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {loading ? "بھیجا جا رہا ہے..." : "Base پر ETH بھیجیں"}
      </button>

      {status && <p className="text-sm">{status}</p>}
      {txHash && (
        <p className="text-xs break-all">
          Tx Hash: {txHash}
        </p>
      )}
    </form>
  );
}
