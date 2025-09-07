// context/index.tsx
"use client";

import { wagmiAdapter, projectId } from "@/config";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createAppKit } from "@reown/appkit/react";
import {avalanche } from "@reown/appkit/networks";
import React, { type ReactNode } from "react";
import { cookieToInitialState, WagmiProvider, type Config } from "wagmi";

// Set up queryClient
const queryClient = new QueryClient();

if (!projectId) {
  throw new Error("Project ID is not defined");
}

// Set up metadata
const metadata = {
  name: "Credify",
  description: "CREDIFY - Identity-First Commerce Revolution",
  url: "https://credifymarket.xyz/", // origin must match your domain & subdomain
  icons: ["https://credifymarket.xyz/favicon.png"],
};

// Create the modal
createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks: [avalanche],
  defaultNetwork: avalanche,
  metadata: metadata,
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': '#fffff',
  },
  features: {
    analytics: true, // Optional - defaults to your Cloud configuration
  },
});

function Web3ModalProvider({
  children,
  cookies,
}: {
  children: ReactNode;
  cookies?: string | null;
}) {
  const initialState = cookieToInitialState(
    wagmiAdapter.wagmiConfig as Config,
    cookies
  );

  return (
    <WagmiProvider
      config={wagmiAdapter.wagmiConfig as Config}
      initialState={initialState}
    >
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}

export default Web3ModalProvider;
