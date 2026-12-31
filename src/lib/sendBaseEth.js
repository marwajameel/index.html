import { ethers } from "ethers";

// Client-side wallet signer only; never store private keys in code or server routes.
export async function sendBaseEth(signer, toAddress, amountEth) {
  const tx = await signer.sendTransaction({
    to: toAddress,
    value: ethers.parseEther(String(amountEth)),
  });
  return tx.wait();
}
