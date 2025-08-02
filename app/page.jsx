'use client'; // This page MUST be a client component.

import { useState, useEffect } from 'react';
import { useAccount, useReadContract } from 'wagmi';
import { useSocket } from './contexts/SocketContext';
import { battleGameAddress, battleGameAbi } from '@/lib/contracts';

// Import all the UI components
import SplashScreen from './components/SplashScreen';
import CreateProfile from './components/CreateProfile';
import LobbyView from './components/LobbyView';
import BattleView from './components/BattleView';
import RecordResult from './components/RecordResult';

const WelcomeView = () => (
    <div className="text-center animate-fade-in-up">
        <h2 className="text-4xl font-press-start text-primary">Welcome to Chainmon Arena</h2>
        <p className="mt-8 text-xl text-white">Connect your wallet in the top right to begin!</p>
    </div>
);
const Loader = () => (
    <div className="flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary"></div>
        <p className="mt-4 text-text-light">Loading On-Chain Data...</p>
    </div>
);

export default function HomePage() {
    const [gameState, setGameState] = useState('SplashScreen');
    const { address, isConnected } = useAccount();
    const socket = useSocket();
    
    const [battleState, setBattleState] = useState(null);
    const [battleResult, setBattleResult] = useState(null);

    const { data: userProfile, refetch: refetchProfile, isLoading: isLoadingProfile } = useReadContract({
        address: battleGameAddress,
        abi: battleGameAbi,
        functionName: 'getUserProfile',
        args: [address],
        query: { enabled: isConnected }
    });
    const hasProfile = userProfile?.exists;

    useEffect(() => {
        if (!socket) return;
        
        const onBattleStarted = (state) => setBattleState(state);
        const onGameOver = (result) => {
            setBattleState(null);
            setBattleResult(result);
        };

        socket.on('battle_started', onBattleStarted);
        socket.on('game_over', onGameOver);

        return () => {
            socket.off('battle_started', onBattleStarted);
            socket.off('game_over', onGameOver);
        };
    }, [socket]);

    useEffect(() => {
        if (gameState === 'SplashScreen') return;
        if (!isConnected) { setGameState('WelcomeView'); return; }
        if (isLoadingProfile) { setGameState('Loading'); return; }
        
        if (battleResult)      { setGameState('RecordResult'); }
        else if (battleState)  { setGameState('BattleView');   }
        else if (hasProfile)   { setGameState('LobbyView');    } 
        else                   { setGameState('CreateProfile');}

    }, [isConnected, isLoadingProfile, hasProfile, battleState, battleResult, gameState]);

    const renderContent = () => {
        switch (gameState) {
            case 'SplashScreen':  return <SplashScreen onContinue={() => setGameState('Loading')} />;
            case 'WelcomeView':   return <WelcomeView />;
            case 'CreateProfile': return <CreateProfile onSuccess={refetchProfile} />;
            case 'LobbyView':     return <LobbyView profile={userProfile} onRefetchProfile={refetchProfile} />;
            case 'BattleView':    return <BattleView initialBattleState={battleState} />;
            case 'RecordResult':  return <RecordResult result={battleResult} onFinished={() => { setBattleResult(null); refetchProfile(); }} />;
            default:              return <Loader />;
        }
    };
    
    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            {renderContent()}
        </div>
    );
}