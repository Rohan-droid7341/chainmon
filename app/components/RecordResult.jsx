'use client';
import { useAccount } from 'wagmi';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { battleGameAddress, battleGameAbi } from '../../lib/contracts';

export default function RecordResult({ result, onFinished }) {
    const { address } = useAccount();
    const isWinner = result.winner.address === address;

    // Hook to send the transaction
    const { data: hash, writeContract, isPending } = useWriteContract();
    
    // --- FIX: Hook to wait for the transaction to be mined ---
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
        onSuccess: (data) => {
            console.log('Battle result recorded:', data);
            // This now calls the onFinished callback *after* confirmation.
            onFinished();
        }
    });
    
    const isProcessing = isPending || isConfirming;

    const handleRecord = () => {
        writeContract({
            address: battleGameAddress,
            abi: battleGameAbi,
            functionName: 'recordBattleResult',
            args: [isWinner],
        });
    };

    return (
        <div className="text-center p-8 bg-secondary rounded-lg shadow-2xl animate-fade-in-up">
            <h2 className={`font-press-start text-3xl mb-6 ${isWinner ? 'text-green-400' : 'text-red-500'}`}>
                {isWinner ? "You are Victorious!" : "You were Defeated"}
            </h2>
            
            {isSuccess ? <p className="text-lg text-primary">Result recorded!</p> : (
                <p className="text-text-light mb-6">Submit the result to the blockchain to update your profile.</p>
            )}
            
            <button onClick={handleRecord} disabled={isProcessing || isSuccess} className="px-6 py-4 font-press-start bg-primary text-white rounded-lg disabled:bg-gray-500">
                {isConfirming ? "Mining..." : isPending ? "Confirm..." : isSuccess ? "Done!" : "Record Battle Result"}
            </button>
            
            {isSuccess && <button onClick={onFinished} className="mt-6 text-text-dark hover:text-white">Back to Lobby</button>}
        </div>
    );
}