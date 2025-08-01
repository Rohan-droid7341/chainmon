'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useSocket } from './contexts/SocketContext';
import SplashScreen from './components/SplashScreen';
import LobbyView from './components/LobbyView';
import BattleView from './components/BattleView';

const WelcomeView = () => (
    <div className="text-center animate-fade-in-up">
        <h2 className="text-4xl font-press-start text-primary">Welcome to the Arena</h2>
        <p className="mt-12 font-bold text-xl text-white">Connect your wallet in the top right to begin!</p>
    </div>
);
const Loader = () => (<div className="flex items-center justify-center min-h-screen"><div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary"></div></div>);


export default function HomePage() {
    // States: SplashScreen, WelcomeView, LobbyView, BattleView
    const [gameState, setGameState] = useState('SplashScreen');
    const { address, isConnected, isConnecting } = useAccount();
    const socket = useSocket();
    const [isClient, setIsClient] = useState(false);
    const [initialBattleState, setInitialBattleState] = useState(null);

    useEffect(() => { setIsClient(true) }, []);

    // Listen for the socket server to initiate a battle
    useEffect(() => {
        if (!socket) return;
        const handleBattleStart = (battleState) => setInitialBattleState(battleState);
        socket.on('battle_started', handleBattleStart);
        return () => { socket.off('battle_started', handleBattleStart); };
    }, [socket]);

    const determineGameState = () => {
        if (!isConnected) return 'WelcomeView';
        if (initialBattleState) return 'BattleView';
        return 'LobbyView';
    };

    // Main effect to route the user
    useEffect(() => {
        if (gameState !== 'SplashScreen') {
            setGameState(determineGameState());
        }
    }, [isConnected, initialBattleState]);

    const handleContinueFromSplash = () => setGameState(determineGameState());

    const renderContent = () => {
        if (!isClient || isConnecting) return <Loader />;

        switch (gameState) {
            case 'SplashScreen':
                return <SplashScreen onContinue={handleContinueFromSplash} />;
            case 'WelcomeView':
                return <WelcomeView />;
            case 'LobbyView':
                return <LobbyView />;
            case 'BattleView':
                return <BattleView initialBattleState={initialBattleState} onBattleEnd={() => setInitialBattleState(null)} />;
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