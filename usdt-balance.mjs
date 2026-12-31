import { createPublicClient, http, erc20Abi, formatUnits } from "viem";
import { mainnet } from "viem/chains";

const USDT_ADDRESS = "0xdAC17F958D2ee523a2206206994597C13D831ec7";

export async function getUsdtBalanceViem(rpcUrl, walletAddress) {
  const client = createPublicClient({
    chain: mainnet,
    transport: http(rpcUrl),
  });

  const rawBalance = await client.readContract({
    address: USDT_ADDRESS,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [walletAddress],
  });

  return {
    raw: rawBalance.toString(),
    formatted: formatUnits(rawBalance, 6),
  };
}

const rpcUrl = process.argv[2];
const walletAddress = process.argv[3];

if (rpcUrl && walletAddress) {
  const bal = await getUsdtBalanceViem(rpcUrl, walletAddress);
  console.log(bal);
}
