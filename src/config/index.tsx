// config/index.tsx

import { cookieStorage, createStorage } from "@wagmi/core";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { avalanche } from "@reown/appkit/networks";

// Get projectId from https://cloud.reown.com
export const projectId = process.env.REOWN_PROJECT_ID || "4756426d7b54eab8ff870a3ba5a956c3"

if (!projectId) {
  throw new Error("Project ID is not defined");
}

export const networks = [avalanche];

//Set up the Wagmi Adapter (Config)
export const wagmiAdapter = new WagmiAdapter({
  storage: createStorage({
    storage: cookieStorage,
  }),
  ssr: true,
  projectId,
  networks,
});

export const config = wagmiAdapter.wagmiConfig;
