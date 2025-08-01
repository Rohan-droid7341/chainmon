'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useSocket } from '../contexts/SocketContext';
// Note: We're keeping the on-chain read/write hooks for stats and upgrades,
// but battle initiation is now handled by sockets.
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { characterNFTAddress, characterNFTAbi } from '../../lib/CharacterNFT';


const UpgradeButton = ({ onUpgraded }) => { /* ... (code from previous step, no changes) ... */ };


export default function BattleLobby() {
    const { address } = useAccount();
    const socket = useSocket();
    const [opponentAddress, setOpponentAddress] = useState('');
    const [incomingChallenge, setIncomingChallenge] = useState(null);

    // Announce presence in the lobby when the component mounts
    useEffect(() => {
        if (socket && address) {
            socket.emit('join_lobby', address);

            const handleChallenge = ({ challengerAddress }) => {
                setIncomingChallenge(challengerAddress);
            };
            socket.on('challenge_received', handleChallenge);
            
            return () => {
                socket.off('challenge_received', handleChallenge);
            };
        }
    }, [socket, address]);

    const handleChallengePlayer = () => {
        if (!opponentAddress.trim() || !address) {
            alert('Please enter a valid opponent address.');
            return;
        }
        socket.emit('challenge_player', { challengerAddress: address, opponentAddress });
        alert(`Challenge sent to ${opponentAddress}!`);
    };

    const handleAcceptChallenge = () => {
        if (!incomingChallenge || !address) return;
        socket.emit('challenge_accepted', { challengerAddress: incomingChallenge, opponentAddress: address });
        setIncomingChallenge(null);
    };

    const { data: characterStats, refetch: refetchStats } = useReadContract({
        address: characterNFTAddress, abi: characterNFTAbi, functionName: 'getCharacter', args: [address]
    });
    const [level, attackPower, wins, losses] = characterStats || [0, 0, 0, 0];

    // Main Lobby UI
    const MainLobby = () => (
        <div className="w-full max-w-2xl mx-auto p-6 bg-secondary border-2 border-accent rounded-lg shadow-2xl animate-fade-in-up">
            <h2 className="font-press-start text-2xl text-primary mb-6 text-center">Player Lobby</h2>
            <div className="grid grid-cols-2 gap-4 mb-8 text-lg">
                <div className="bg-accent p-4 rounded"><strong>Level:</strong> <span className="text-primary font-bold">{Number(level)}</span></div>
                <div className="bg-accent p-4 rounded"><strong>Attack:</strong> <span className="text-primary font-bold">{Number(attackPower)}</span></div>
                <div className="bg-accent p-4 rounded"><strong>Wins:</strong> <span className="text-green-400 font-bold">{Number(wins)}</span></div>
                <div className="bg-accent p-4 rounded"><strong>Losses:</strong> <span className="text-red-500 font-bold">{Number(losses)}</span></div>
            </div>
            <div className="mb-8">
                <h3 className="font-press-start text-lg text-center mb-3">Power Up</h3>
                <UpgradeButton onUpgraded={refetchStats} />
            </div>
            <div>
                <h3 className="font-press-start text-lg text-center mb-3">Challenge a Player</h3>
                <input type="text" placeholder="Enter opponent's wallet address" value={opponentAddress} onChange={(e) => setOpponentAddress(e.target.value)} className="w-full p-3 bg-game-bg border-2 border-accent rounded-lg mb-4 text-text-light focus:outline-none focus:ring-2 focus:ring-primary"/>
                <button onClick={handleChallengePlayer} className="w-full px-4 py-3 font-press-start text-base bg-primary text-white rounded-lg shadow-lg hover:bg-red-700 transition-transform transform hover:scale-105">
                    Challenge
                </button>
            </div>
        </div>
    );

    // Incoming Challenge Notification UI
    const ChallengeNotification = () => (
        <div className="w-full max-w-md mx-auto p-8 bg-secondary border-2 border-primary rounded-lg shadow-2xl animate-fade-in-up text-center">
            <h3 className="font-press-start text-xl text-primary animate-pulse">Challenge Received!</h3>
            <p className="my-6 text-text-light break-words">
                <span className="font-bold">{incomingChallenge}</span> wants to battle!
            </p>
            <div className="flex justify-center gap-4">
                <button onClick={handleAcceptChallenge} className="px-6 py-3 bg-green-600 text-white font-press-start rounded hover:bg-green-700">Accept</button>
                <button onClick={() => setIncomingChallenge(null)} className="px-6 py-3 bg-red-600 text-white font-press-start rounded hover:bg-red-700">Decline</button>
            </div>
        </div>
    );

    return incomingChallenge ? <ChallengeNotification /> : <MainLobby />;
}