
'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWatchContractEvent } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import SplashScreen from './components/SplashScreen';
import MintCharacter from './components/MintCharacter';
import BattleLobby from './components/BattleLobby'; // <-- Import Lobby
import BattleView from './components/BattleView';   // <-- Import Battle View

import { characterNFTAddress, characterNFTAbi } from '../lib/CharacterNFT';

// StartupScene remains the same, showing the ConnectButton
const StartupScene = () => (
  <div className="text-center animate-fade-in-up">
    <h1
      className="text-6xl md:text-7xl font-press-start text-primary drop-shadow-[0_5px_15px_rgba(233,69,96,0.4)] animate-subtle-bob"
      style={{ animationDelay: '0.2s' }}
    >
      Chainmon
    </h1>
    <div className="mt-16 animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
      {/* --- REPLACED with RainbowKit's button --- */}
      <ConnectButton
        label="Connect Wallet"
        accountStatus="address"
        chainStatus="icon"
        showBalance={false}
      />
    </div>
    <div className="mt-6 animate-fade-in-up" style={{ animationDelay: '1.0s' }}>
      <button
        onClick={() => alert("Welcome! Explore the marketplace and see other Chainmons.")}
        className="px-6 py-2 font-sans font-bold text-sm text-text-dark hover:text-text-light transition-colors"
      >
        Take a look around first
      </button>
    </div>
  </div>
);

export default function HomePage() {
    const [gameState, setGameState] = useState('SplashScreen');
    const { address, isConnected, isConnecting } = useAccount();
    const [isClient, setIsClient] = useState(false);
    
    useEffect(() => { setIsClient(true) }, []);

    // 1. Check if the user has a character
    const { data: characterTokenId, refetch: refetchTokenId } = useReadContract({
        address: characterNFTAddress,
        abi: characterNFTAbi,
        functionName: 'ownerToTokenId',
        args: [address],
        query: { enabled: isConnected && !!address },
    });
    const hasCharacter = characterTokenId && Number(characterTokenId) > 0;

    // 2. Check if the user is in an active battle
    const { data: battleData, refetch: refetchBattle } = useReadContract({
        address: characterNFTAddress,
        abi: characterNFTAbi,
        functionName: 'getCurrentBattle',
        args: [address],
        query: { enabled: hasCharacter }, // Only run if they have a character
    });
    const isInActiveBattle = battleData?.[1]?.active === true;
    
    // Listen for the BattleStarted event to automatically move the user to the battle view
    useWatchContractEvent({
        address: characterNFTAddress,
        abi: characterNFTAbi,
        eventName: 'BattleStarted',
        onLogs: (logs) => {
            // Check if the current user is part of this new battle
            const isParticipant = logs.some(log => log.args.playerA === address || log.args.playerB === address);
            if (isParticipant) {
                refetchBattle(); // Refetch battle data to update the state
            }
        },
    });

    const determineGameState = () => {
        if (!isConnected) return 'MainMenu';
        if (!hasCharacter) return 'MintCharacter';
        if (isInActiveBattle) return 'BattleView';
        return 'BattleLobby';
    };
    
    const handleContinueFromSplash = () => {
        setGameState(determineGameState());
    };
    
    // Effect to handle state transitions after connection or other changes
    useEffect(() => {
        if (gameState !== 'SplashScreen') {
            setGameState(determineGameState());
        }
    }, [isConnected, hasCharacter, isInActiveBattle]);

    const renderContent = () => {
        if (!isClient || isConnecting) {
            return <div className="flex items-center justify-center min-h-screen"><div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary"></div></div>;
        }

        switch (gameState) {
            case 'SplashScreen':
                return <SplashScreen onContinue={handleContinueFromSplash} />;
            case 'MainMenu':
                return <StartupScene />;
            case 'MintCharacter':
                return <MintCharacter onMinted={() => { refetchTokenId(); }} />;
            case 'BattleLobby':
                return <BattleLobby onBattleStart={() => refetchBattle()} />;
            case 'BattleView':
                return <BattleView onBattleEnd={() => refetchBattle()} />;
            default:
                return <SplashScreen onContinue={handleContinueFromSplash} />;
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-4 overflow-hidden">
            {renderContent()}
        </div>
    );
}