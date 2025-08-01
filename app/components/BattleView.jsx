'use client';

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useWatchContractEvent } from 'wagmi';
import { parseEther } from 'viem';
import { characterNFTAddress, characterNFTAbi } from '../../lib/CharacterNFT';

export default function BattleView({ onBattleEnd }) {
    const { address } = useAccount();

    // Read the current battle state. We refetch every 5 seconds to keep it updated.
    const { data: battleData, refetch: refetchBattle } = useReadContract({
        address: characterNFTAddress,
        abi: characterNFTAbi,
        functionName: 'getCurrentBattle',
        args: [address],
        config: {
            refetchInterval: 5000, // Poll for changes
        }
    });

    // Destructure data for easy access
    const battleId = battleData?.[0] || 0;
    const battle = battleData?.[1];

    // Hooks for Attack and Heal
    const { writeContract: attack, isPending: isAttacking } = useWriteContract();
    const { writeContract: heal, isPending: isHealing } = useWriteContract();
    const healFee = parseEther('0.00001');

    // Listen for contract events to provide a real-time feel
    useWatchContractEvent({
        address: characterNFTAddress,
        abi: characterNFTAbi,
        eventName: 'AttackMade',
        onLogs: () => refetchBattle(), // When an attack happens, refetch the battle state
    });
    useWatchContractEvent({
        address: characterNFTAddress,
        abi: characterNFTAbi,
        eventName: 'BattleResult',
        onLogs: () => refetchBattle(), // When the battle ends, refetch
    });

    if (!battle || !battle.active) {
        return (
            <div className="text-center animate-fade-in-up">
                <h2 className="font-press-start text-2xl text-primary mb-6">Battle Concluded</h2>
                <p className="text-text-light mb-8">The battle has ended. Returning to the lobby...</p>
                <button onClick={onBattleEnd} className="px-6 py-3 font-press-start bg-primary text-white rounded-lg">
                    Back to Lobby
                </button>
            </div>
        );
    }
    
    const isMyTurn = battle.turn === address;
    const amIPlayerA = battle.playerA === address;
    const myHp = amIPlayerA ? Number(battle.hpA) : Number(battle.hpB);
    const opponentHp = amIPlayerA ? Number(battle.hpB) : Number(battle.hpA);
    const opponentAddress = amIPlayerA ? battle.playerB : battle.playerA;

    return (
        <div className="w-full max-w-4xl mx-auto p-6 bg-secondary border-2 border-accent rounded-lg shadow-2xl animate-fade-in-up">
            <h2 className="font-press-start text-3xl text-red-500 mb-6 text-center animate-pulse">BATTLE!</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-center">
                {/* Your Character */}
                <div className="p-4 border-2 border-primary rounded-lg">
                    <h3 className="font-press-start text-lg text-primary">YOU</h3>
                    <p className="text-sm truncate">{address}</p>
                    <p className="font-bold text-5xl my-4">{myHp} <span className="text-2xl">HP</span></p>
                </div>
                {/* Opponent Character */}
                <div className="p-4 border-2 border-gray-600 rounded-lg">
                    <h3 className="font-press-start text-lg text-gray-400">OPPONENT</h3>
                    <p className="text-sm truncate">{opponentAddress}</p>
                    <p className="font-bold text-5xl my-4">{opponentHp} <span className="text-2xl">HP</span></p>
                </div>
            </div>

            <div className="mt-8 text-center">
                <p className={`font-press-start text-xl ${isMyTurn ? 'text-green-400' : 'text-red-500'}`}>
                    {isMyTurn ? "YOUR TURN" : "OPPONENT'S TURN"}
                </p>
            </div>
            
            {/* Action Buttons */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                    onClick={() => attack({ address: characterNFTAddress, abi: characterNFTAbi, functionName: 'attack' })}
                    disabled={!isMyTurn || isAttacking || isHealing}
                    className="px-6 py-4 font-press-start text-lg bg-red-600 text-white rounded-lg shadow-lg hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                    {isAttacking ? 'Attacking...' : 'Attack'}
                </button>
                <button
                    onClick={() => heal({ address: characterNFTAddress, abi: characterNFTAbi, functionName: 'healDuringBattle', value: healFee })}
                    disabled={isHealing || isAttacking}
                    className="px-6 py-4 font-press-start text-lg bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                    {isHealing ? 'Healing...' : `Heal (${healFee.toString()} ETH)`}
                </button>
            </div>
        </div>
    );
}