import { type Address, encodeFunctionData, erc20Abi, parseUnits } from "viem";
import { client } from "./client";
import { swapAbi } from "./swapAbi";

const BASE_USDC_ADDRESS: Address =
  "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const SWAP_ADDRESS: Address =
  "0xB0AEC4c25E8332256A91bBaf169E3C32dfC3C33C";

export async function runBatchSwap(amountUsdc = "5000", minWethOut = "1") {
  const amountIn = parseUnits(amountUsdc, 6);
  const minOut = parseUnits(minWethOut, 18);

  const { id } = await client.sendCalls({
    calls: [
      {
        to: BASE_USDC_ADDRESS,
        data: encodeFunctionData({
          abi: erc20Abi,
          functionName: "approve",
          args: [SWAP_ADDRESS, amountIn],
        }),
      },
      {
        to: SWAP_ADDRESS,
        data: encodeFunctionData({
          abi: swapAbi,
          functionName: "swapUSDCtoWETH",
          args: [amountIn, minOut],
        }),
      },
    ],
  });

  const result = await client.waitForCallsStatus({ id });
  return result;
}
