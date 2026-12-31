import { createPublicClient, formatUnits, http, type Address, erc20Abi } from "viem";
import { base, mainnet } from "viem/chains";

export type SupportedNetwork = "ethereum" | "base";

export interface StablecoinConfig {
  symbol: string;
  network: SupportedNetwork;
  address: Address;
}

const mainnetClient = createPublicClient({
  chain: mainnet,
  transport: http(process.env.NEXT_PUBLIC_ETH_RPC_URL || undefined),
});

const baseClient = createPublicClient({
  chain: base,
  transport: http(process.env.NEXT_PUBLIC_BASE_RPC_URL || undefined),
});

export const TRACKED_STABLECOINS: StablecoinConfig[] = [
  { symbol: "USDT", network: "ethereum", address: "0xdAC17F958D2ee523a2206206994597C13D831ec7" },
  { symbol: "USDC", network: "ethereum", address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" },
  { symbol: "USDS", network: "ethereum", address: "0xdC035D45d973E3EC169d2276DDab16f1e4073803" },
  { symbol: "USDE", network: "ethereum", address: "0x4c9EDD5852cd905f086C759E8383e09bff1E68B3" },
  { symbol: "DAI", network: "ethereum", address: "0x6B175474E89094C44Da98b954EedeAC495271d0F" },
  { symbol: "USDC", network: "base", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
];

export async function getStablecoinBalances(account: Address) {
  return Promise.all(
    TRACKED_STABLECOINS.map(async (token) => {
      const client = token.network === "base" ? baseClient : mainnetClient;
      const [rawBalance, decimals] = await Promise.all([
        client.readContract({ address: token.address, abi: erc20Abi, functionName: "balanceOf", args: [account] }),
        client.readContract({ address: token.address, abi: erc20Abi, functionName: "decimals" }),
      ]);
      return {
        symbol: token.symbol,
        network: token.network,
        address: token.address,
        balance: formatUnits(rawBalance, decimals),
      };
    })
  );
}
