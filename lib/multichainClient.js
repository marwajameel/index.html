import { createMultichainClient, getInfuraRpcUrls } from '@metamask/connect-multichain';

let clientPromise = null;

export async function getMultichainClient() {
  if (clientPromise) {
    return clientPromise;
  }

  const infuraApiKey = process.env.NEXT_PUBLIC_INFURA_API_KEY;
  const fallbackUrl = 'https://jamil-wallet-app.vercel.app';

  clientPromise = createMultichainClient({
    dapp: {
      name: 'Kalyal Web3 Labs',
      url: typeof window !== 'undefined' ? window.location.href : fallbackUrl,
      iconUrl: `${fallbackUrl}/icon.png`,
    },
    api: {
      supportedNetworks: {
        ...getInfuraRpcUrls({ infuraApiKey }),
        ...(infuraApiKey
          ? { 'eip155:137': `https://polygon-mainnet.infura.io/v3/${infuraApiKey}` }
          : {}),
      },
    },
  });

  return clientPromise;
}
