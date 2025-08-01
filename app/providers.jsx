'use client';

import { WagmiProvider } from 'wagmi';
import { config } from '../lib/wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'; // <-- Import RainbowKitProvider
import { ReactNode } from 'react';

const queryClient = new QueryClient();

export function Providers({ children }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {/* Wrap your app with RainbowKitProvider */}
        <RainbowKitProvider
            theme={darkTheme({
                accentColor: '#e94560', // Your primary color
                accentColorForeground: 'white',
                borderRadius: 'medium',
                fontStack: 'system',
                overlayBlur: 'small',
            })}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}