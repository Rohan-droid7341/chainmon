'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useSocket } from '../contexts/SocketContext';

const PlayerCard = ({ player, isYou }) => (
    <div className={`p-6 border-2 rounded-lg transition-all ${isYou ? 'border-primary' : 'border-gray-600'}`}>
        <h3 className={`font-press-start text-lg truncate ${isYou ? 'text-primary' : 'text-gray-400'}`}>{isYou ? 'YOU' : 'OPPONENT'}</h3>
        <p className="text-sm text-text-dark truncate">{player.address}</p>
        <div className="mt-4">
            <p className="font-bold text-5xl">{player.hp} <span className="text-3xl text-red-500">HP</span></p>
            <p className="text-sm mt-2">ATK: {player.attack} | DEF: {player.defense}</p>
        </div>
    </div>
);

export default function BattleView({ initialBattleState, onBattleEnd }) {
    const { address } = useAccount();
    const socket = useSocket();
    const [battleState, setBattleState] = useState(initialBattleState);
    const [eventText, setEventText] = useState('Battle Start!');
    const [winner, setWinner] = useState(null);

    useEffect(() => {
        const handleStateUpdate = ({ battle, eventText }) => {
            setBattleState(battle);
            setEventText(eventText);
        };
        const handleGameOver = ({ winner }) => setWinner(winner);

        socket.on('game_state_update', handleStateUpdate);
        socket.on('game_over', handleGameOver);
        return () => {
            socket.off('game_state_update', handleStateUpdate);
            socket.off('game_over', handleGameOver);
        };
    }, [socket]);

    const handleMove = (move) => socket.emit('player_move', { battleId: battleState.battleId, playerAddress: address, move });

    if (winner) {
        return (
            <div className="text-center animate-fade-in-up">
                <h2 className="font-press-start text-3xl mb-6">Game Over!</h2>
                <p className={`text-2xl font-bold ${winner === address ? 'text-green-400' : 'text-red-500'}`}>{winner === address ? "You are victorious!" : "You have been defeated."}</p>
                <button onClick={onBattleEnd} className="mt-10 px-8 py-4 font-press-start bg-primary text-white rounded-lg">Back to Lobby</button>
            </div>
        );
    }

    if (!battleState) return <p>Loading Battle...</p>;

    const isMyTurn = battleState.turn === address;
    const myPlayer = battleState.players[address];
    const opponentAddress = Object.keys(battleState.players).find(p => p !== address);
    const opponentPlayer = battleState.players[opponentAddress];

    return (
        <div className="w-full max-w-4xl mx-auto p-6 bg-secondary border-2 border-accent rounded-lg">
            <h2 className="font-press-start text-3xl text-red-500 mb-6 text-center animate-pulse">BATTLE!</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-center">
                <PlayerCard player={myPlayer} isYou={true} />
                <PlayerCard player={opponentPlayer} isYou={false} />
            </div>
            <div className="mt-8 text-center h-8 font-press-start text-yellow-400">{eventText}</div>
            <div className="mt-4 text-center">
                <p className={`font-press-start text-2xl ${isMyTurn ? 'text-green-400' : 'text-red-500'}`}>{isMyTurn ? "YOUR TURN" : "OPPONENT'S TURN"}</p>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4">
                <button onClick={() => handleMove('attack')} disabled={!isMyTurn} className="px-6 py-4 font-press-start text-lg bg-red-600 text-white rounded-lg disabled:bg-gray-600">Attack</button>
                <button onClick={() => handleMove('defend')} disabled={!isMyTurn} className="px-6 py-4 font-press-start text-lg bg-blue-600 text-white rounded-lg disabled:bg-gray-600">Defend</button>
            </div>
        </div>
    );
}