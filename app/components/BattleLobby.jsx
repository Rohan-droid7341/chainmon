'use client';

import { useState } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { characterNFTAddress, characterNFTAbi } from '../../lib/CharacterNFT';

// A small component for the upgrade button to keep the main component clean
const UpgradeButton = ({ onUpgraded }) => {
  const { data: hash, error, isPending, writeContract } = useWriteContract();
  const upgradeFee = parseEther('0.00001'); // The fee from the contract

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
    onSuccess: () => onUpgraded(), // Call the refetch function on success
  });

  const handleUpgrade = () => {
    writeContract({
      address: characterNFTAddress,
      abi: characterNFTAbi,
      functionName: 'upgradeAttackPower',
      value: upgradeFee, // Send the required ETH with the transaction
    });
  };

  return (
    <>
      <button
        onClick={handleUpgrade}
        disabled={isPending || isConfirming}
        className="w-full px-4 py-3 font-press-start text-sm bg-green-600 text-white rounded-lg shadow-lg hover:bg-green-700 transition-transform transform hover:scale-105 disabled:bg-gray-500"
      >
        {isPending && 'Confirm...'}
        {isConfirming && 'Upgrading...'}
        {!isPending && !isConfirming && `Upgrade Attack (+50 for ${upgradeFee.toString()} ETH)`}
      </button>
      {error && <p className="text-red-500 text-xs mt-2">{error.shortMessage}</p>}
    </>
  );
};


export default function BattleLobby({ onBattleStart }) {
  const { address } = useAccount();
  const [opponentAddress, setOpponentAddress] = useState('');
  
  // Hook to read character stats
  const { data: characterStats, refetch: refetchStats } = useReadContract({
    address: characterNFTAddress,
    abi: characterNFTAbi,
    functionName: 'getCharacter',
    args: [address],
  });

  // Hook to write the startBattle function
  const { writeContract: startBattle, isPending: isStartingBattle, error: startBattleError } = useWriteContract();

  const handleStartBattle = () => {
    if (!opponentAddress) {
      alert('Please enter an opponent address.');
      return;
    }
    startBattle({
        address: characterNFTAddress,
        abi: characterNFTAbi,
        functionName: 'startBattle',
        args: [opponentAddress]
    }, {
        onSuccess: () => {
            // The parent component will listen for the event to switch views
            onBattleStart();
        }
    });
  };
  
  // Destructure stats for cleaner access
  const [level, attackPower, battlesWon, battlesLost] = characterStats || [0, 0, 0, 0];

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-secondary border-2 border-accent rounded-lg shadow-2xl animate-fade-in-up">
        <h2 className="font-press-start text-2xl text-primary mb-6 text-center">Player Lobby</h2>

        {/* Character Stats Section */}
        <div className="grid grid-cols-2 gap-4 mb-8 text-lg">
            <div className="bg-accent p-4 rounded"><strong>Level:</strong> <span className="text-primary font-bold">{Number(level)}</span></div>
            <div className="bg-accent p-4 rounded"><strong>Attack:</strong> <span className="text-primary font-bold">{Number(attackPower)}</span></div>
            <div className="bg-accent p-4 rounded"><strong>Wins:</strong> <span className="text-green-400 font-bold">{Number(battlesWon)}</span></div>
            <div className="bg-accent p-4 rounded"><strong>Losses:</strong> <span className="text-red-500 font-bold">{Number(battlesLost)}</span></div>
        </div>

        {/* Upgrade Attack Section */}
        <div className="mb-8">
            <h3 className="font-press-start text-lg text-center mb-3">Power Up</h3>
            <UpgradeButton onUpgraded={refetchStats} />
        </div>

        {/* Challenge Section */}
        <div>
            <h3 className="font-press-start text-lg text-center mb-3">Challenge a Player</h3>
            <input
                type="text"
                placeholder="Enter opponent's wallet address"
                value={opponentAddress}
                onChange={(e) => setOpponentAddress(e.target.value)}
                className="w-full p-3 bg-game-bg border-2 border-accent rounded-lg mb-4 text-text-light focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
                onClick={handleStartBattle}
                disabled={isStartingBattle}
                className="w-full px-4 py-3 font-press-start text-base bg-primary text-white rounded-lg shadow-lg hover:bg-red-700 transition-transform transform hover:scale-105 disabled:bg-gray-500"
            >
                {isStartingBattle ? 'Starting Battle...' : 'Start Battle'}
            </button>
            {startBattleError && <p className="text-red-500 text-xs mt-2">{startBattleError.shortMessage}</p>}
        </div>
    </div>
  );
}