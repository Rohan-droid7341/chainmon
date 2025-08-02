'use client'; // This directive is ESSENTIAL. It marks this file as a Client Component.

import { WagmiProvider, createConfig, http } from 'wagmi';
import { mainnet, sepolia } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider, getDefaultConfig } from '@rainbow-me/rainbowkit';

// 1. Create your wagmi config WITHIN this client component file.
// This prevents it from being part of the server-side bundle in a way that causes issues.
const config = getDefaultConfig({
    appName: 'Chainmon Game',
    projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID, // Ensure this is in your .env.local
    chains: [sepolia, mainnet],
    ssr: true, // Important for Next.js App Router
});

// 2. Create a new QueryClient instance.
const queryClient = new QueryClient();

// 3. Create the Providers component.
export function Providers({ children }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>{children}</RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}