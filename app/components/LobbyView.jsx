'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useSocket } from '../contexts/SocketContext';

export default function LobbyView() {
    const { address } = useAccount();
    const socket = useSocket();
    const [lobbyPlayers, setLobbyPlayers] = useState([]);
    const [incomingChallenge, setIncomingChallenge] = useState(null);

    useEffect(() => {
        if (!socket || !address) return;

        // Announce presence and get the current lobby list
        socket.emit('join_lobby', address);
        
        const handleLobbyUpdate = (players) => setLobbyPlayers(players.filter(p => p !== address));
        const handleChallenge = ({ challengerAddress }) => setIncomingChallenge(challengerAddress);
        const handleFeedback = ({ message }) => alert(message);

        socket.on('lobby_update', handleLobbyUpdate);
        socket.on('challenge_received', handleChallenge);
        socket.on('challenge_feedback', handleFeedback);

        return () => {
            socket.off('lobby_update', handleLobbyUpdate);
            socket.off('challenge_received', handleChallenge);
            socket.off('challenge_feedback', handleFeedback);
        };
    }, [socket, address]);

    const handleChallengePlayer = (opponentAddress) => {
        socket.emit('challenge_player', { challengerAddress: address, opponentAddress });
        alert(`Challenge sent to ${opponentAddress.substring(0, 8)}...`);
    };

    const handleAcceptChallenge = () => {
        socket.emit('challenge_accepted', { challengerAddress: incomingChallenge, opponentAddress: address });
        setIncomingChallenge(null);
    };
    
    const handleDeclineChallenge = () => {
        socket.emit('challenge_declined', { challengerAddress: incomingChallenge });
        setIncomingChallenge(null);
    };

    if (incomingChallenge) {
        return (
            <div className="w-full max-w-md mx-auto p-8 bg-secondary border-2 border-primary rounded-lg shadow-2xl text-center">
                <h3 className="font-press-start text-xl text-primary animate-pulse">Challenge Received!</h3>
                <p className="my-6 text-text-light break-words">{incomingChallenge.substring(0, 8)}... wants to battle!</p>
                <div className="flex justify-center gap-4">
                    <button onClick={handleAcceptChallenge} className="px-6 py-3 bg-green-600 text-white font-press-start rounded">Accept</button>
                    <button onClick={handleDeclineChallenge} className="px-6 py-3 bg-red-600 text-white font-press-start rounded">Decline</button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-lg mx-auto p-6 bg-secondary border-2 border-accent rounded-lg shadow-2xl animate-fade-in-up">
            <h2 className="font-press-start text-2xl text-primary mb-6 text-center">Online Players</h2>
            {lobbyPlayers.length > 0 ? (
                <ul className="space-y-3">
                    {lobbyPlayers.map(player => (
                        <li key={player} className="flex justify-between items-center bg-accent p-3 rounded-lg">
                            <span className="text-text-light font-mono truncate">{player}</span>
                            <button onClick={() => handleChallengePlayer(player)} className="px-4 py-2 text-sm font-press-start bg-primary text-white rounded hover:bg-red-700">
                                Battle
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-center text-text-dark">No other players are online. Invite a friend!</p>
            )}
        </div>
    );
}