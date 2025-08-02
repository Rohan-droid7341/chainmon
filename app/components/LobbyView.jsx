'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { useSocket } from '../contexts/SocketContext';
import { battleGameAddress, battleGameAbi } from '../../lib/contracts';
import { convertBigIntsToNumbers } from '../../lib/utils';

const PlayerActions = ({ profile, onAction }) => {
    // ... (This sub-component code is correct and does not need changes)
    const { address } = useAccount();
    const { writeContract, data: hash, isPending } = useWriteContract();
    useWaitForTransactionReceipt({ hash, onSuccess: onAction });

    const { data: userCrates, refetch: refetchCrates } = useReadContract({
        address: battleGameAddress,
        abi: battleGameAbi,
        functionName: 'getUserCrates',
        args: [address]
    });
    
    useEffect(() => {
        if (onAction) refetchCrates();
    }, [onAction, refetchCrates]);

    if (!profile) return null;

    return (
        <div className="mt-4 pt-4 border-t border-accent space-y-3">
            {userCrates?.map((crate, index) => (
                <div key={`crate-${index}`} className="bg-accent p-3 rounded-lg text-sm">
                    <p className="font-bold">Crate: <span className="text-purple-400">{crate.crateType}</span></p>
                    {crate.claimed ? <p className="text-green-400">Claimed!</p> : (
                        <button onClick={() => writeContract({ address: battleGameAddress, abi: battleGameAbi, functionName: 'claimCrate', args: [index]})} className="w-full mt-2 text-xs py-1 bg-blue-600 rounded hover:bg-blue-700" disabled={isPending}>Claim Crate</button>
                    )}
                </div>
            ))}
            <button onClick={() => alert("Minting from claimed crates will be added soon!")} className="w-full px-4 py-2 font-press-start text-xs bg-purple-600 text-white rounded-lg">Mint from Crate</button>
        </div>
    );
};

export default function LobbyView({ profile, onRefetchProfile }) {
    const { address } = useAccount();
    const socket = useSocket();
    const [onlinePlayers, setOnlinePlayers] = useState([]);
    const [incomingChallenge, setIncomingChallenge] = useState(null);
    
    const { data: leagueNames } = useReadContract({
        address: battleGameAddress,
        abi: battleGameAbi,
        functionName: 'leagueNames',
    });

    useEffect(() => {
        if (socket && profile?.exists) {
            const serializableProfile = convertBigIntsToNumbers({ ...profile, address });
            console.log('[LobbyView] Emitting "join_lobby" with profile:', serializableProfile);
            socket.emit('join_lobby', { profile: serializableProfile });
            
            const handleLobbyUpdate = (players) => {
                console.log('[LobbyView] Received "lobby_update" from server with players:', players);
                setOnlinePlayers(players);
            };
            const handleChallengeReceived = ({ challengerAddress, challengerName }) => {
                setIncomingChallenge({ address: challengerAddress, name: challengerName });
            };
            
            socket.on('lobby_update', handleLobbyUpdate);
            socket.on('challenge_received', handleChallengeReceived);
            
            return () => {
                socket.off('lobby_update', handleLobbyUpdate);
                socket.off('challenge_received', handleChallengeReceived);
            };
        }
    }, [socket, profile, address]);
    
    const handleChallengePlayer = (opponentAddress) => {
        if (!address) return;
        socket.emit('challenge_player', { challengerAddress: address, opponentAddress });
        alert(`Challenge sent to ${opponentAddress.substring(0, 8)}...`);
    };

    const handleAcceptChallenge = () => {
        if (!incomingChallenge || !address) return;
        socket.emit('challenge_accepted', { challengerAddress: incomingChallenge.address, opponentAddress: address });
        setIncomingChallenge(null);
    };

    if (incomingChallenge) {
        return (
            <div className="w-full max-w-md mx-auto p-8 bg-secondary border-2 border-primary rounded-lg shadow-2xl text-center animate-fade-in-up">
                <h3 className="font-press-start text-xl text-primary animate-pulse">Challenge Received!</h3>
                <p className="my-6 text-text-light break-words"><span className="font-bold">{incomingChallenge.name}</span> wants to battle!</p>
                <div className="flex justify-center gap-4">
                    <button onClick={handleAcceptChallenge} className="px-6 py-3 bg-green-600 text-white font-press-start rounded hover:bg-green-700">Accept</button>
                    <button onClick={() => setIncomingChallenge(null)} className="px-6 py-3 bg-red-600 text-white font-press-start rounded hover:bg-red-700">Decline</button>
                </div>
            </div>
        );
    }

    // Filter out the current user's own profile before rendering the list.
    const otherPlayers = onlinePlayers.filter(p => p.address !== address);

    return (
        <div className="w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in-up">
            <div className="md:col-span-1 p-4 bg-secondary rounded-lg shadow-lg">
                <h3 className="font-press-start text-lg text-primary border-b border-accent pb-2 mb-4">My Profile</h3>
                {profile ? (
                    <>
                        <p><strong>Name:</strong> {profile.name}</p>
                        <p><strong>Level:</strong> {Number(profile.level)}</p>
                        <p><strong>Trophies:</strong> {Number(profile.trophies)}</p>
                        <p><strong>League:</strong> {leagueNames && typeof profile.league !== 'undefined' ? leagueNames[Number(profile.league)] : '...'}</p>
                        <PlayerActions profile={profile} onAction={onRefetchProfile} />
                    </>
                ) : <p>Loading Profile...</p>}
            </div>
            <div className="md:col-span-2 p-4 bg-secondary rounded-lg shadow-lg">
                <h3 className="font-press-start text-lg text-primary border-b border-accent pb-2 mb-4">Online Players</h3>
                {otherPlayers.length > 0 ? (
                    <ul className="space-y-3">
                        {otherPlayers.map(player => (
                            <li key={player.address} className="flex justify-between items-center bg-accent p-3 rounded-lg">
                                <div>
                                    <p className="font-bold">{player.name}</p>
                                    <p className="text-sm text-text-dark">Lvl {player.level} | {player.trophies} Trophies</p>
                                </div>
                                <button onClick={() => handleChallengePlayer(player.address)} className="px-4 py-2 text-sm font-press-start bg-primary text-white rounded hover:bg-red-700">Battle</button>
                            </li>
                        ))}
                    </ul>
                ) : <p className="text-center text-text-dark mt-8">Lobby is currently empty. Waiting for challengers...</p>}
            </div>
        </div>
    );
}


