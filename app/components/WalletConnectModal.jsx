'use client';

import { useConnect } from 'wagmi';

export default function WalletConnectModal({ isOpen, onClose }) {
  const { connectors, connect } = useConnect();

  if (!isOpen) {
    return null;
  }

  // Find the injected connector (MetaMask) to feature it prominently
  const injectedConnector = connectors.find(c => c.id === 'injected' && c.ready);
  const otherConnectors = connectors.filter(c => c.id !== 'injected' && c.ready);

  return (
    // Backdrop
    <div
      className="fixed inset-0 bg-black bg-opacity-70 z-40 flex justify-center items-center"
      onClick={onClose}
    >
      {/* Modal Container */}
      <div
        className="bg-secondary p-8 rounded-lg border-2 border-accent shadow-2xl w-full max-w-sm animate-fade-in-up"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        <h2 className="font-press-start text-xl text-primary mb-6 text-center">
          Choose Wallet
        </h2>

        <div className="space-y-4">
          {injectedConnector && (
            <button
              key={injectedConnector.id}
              onClick={() => connect({ connector: injectedConnector })}
              className="w-full px-4 py-3 font-press-start text-base bg-primary text-white rounded-lg shadow-lg hover:bg-red-700 transition-transform transform hover:scale-105"
            >
              {injectedConnector.name}
            </button>
          )}
          {otherConnectors.map((connector) => (
            <button
              key={connector.id}
              onClick={() => connect({ connector })}
              className="w-full px-4 py-3 font-bold text-base bg-accent text-text-light rounded-lg shadow-lg hover:bg-opacity-80 transition-transform transform hover:scale-105"
            >
              {connector.name}
            </button>
          ))}
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full text-sm text-text-dark hover:text-text-light transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}