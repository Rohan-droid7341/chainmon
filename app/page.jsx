'use client'; // Essential for using hooks

import { useAccount, useConnect } from 'wagmi';
// REMOVED: No longer need to import InjectedConnector here
import { useEffect, useState } from 'react';

// A mock component for what the user sees after signing in
const CharacterView = ({ address }) => (
  <div className="text-center animate-fade-in-up">
    <h2 className="text-3xl font-press-start text-primary">Welcome Back!</h2>
    <p className="mt-4 text-text-light">
      Signed in as: <span className="font-bold text-primary">{address}</span>
    </p>
    <div className="mt-12">
      <div className="relative inline-block">
        {/* Placeholder for Character NFT */}
        <div className="w-64 h-64 bg-secondary rounded-lg border-2 border-primary shadow-lg flex items-center justify-center">
          <p className="text-text-dark">Loading Character...</p>
        </div>
        <div className="absolute top-0 left-0 w-full h-full border-2 border-primary rounded-lg animate-pulse-glow" />
      </div>
    </div>
    <p className="mt-8 text-text-dark">Your journey is about to begin...</p>
  </div>
);

// The initial landing/connect page
const LoginPage = () => {
  // CORRECTED: useConnect now gives you a 'connect' function and the list of 'connectors' from your config
  const { connect, connectors } = useConnect();

  const handleConnect = () => {
    // CORRECTED: We find the injected connector from the list provided by the hook.
    // This uses the configuration from your `lib/wagmi.js` file.
    const injectedConnector = connectors.find(
      (c) => c.id === 'injected' && c.ready,
    );
    connect({ connector: injectedConnector || connectors[0] });
  };

  return (
    <div className="text-center animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
      <h2 className="text-4xl font-press-start text-primary drop-shadow-lg">
        Enter the Arena
      </h2>
      <p className="mt-4 text-lg text-text-light">
        Connect your wallet to mint your Chainmon and start battling!
      </p>
      <button
        onClick={handleConnect}
        className="mt-12 px-8 py-4 font-press-start text-lg bg-primary text-white rounded-lg shadow-lg hover:bg-red-700 transition-transform transform hover:scale-105 animate-pulse-glow"
      >
        Connect Wallet
      </button>
    </div>
  );
};

export default function HomePage() {
  const { address, isConnected, isConnecting } = useAccount();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || isConnecting) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      {isConnected && address ? <CharacterView address={address} /> : <LoginPage />}
    </div>
  );
}