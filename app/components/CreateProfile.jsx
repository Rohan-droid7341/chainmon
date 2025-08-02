'use client';
import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { battleGameAddress, battleGameAbi } from '../../lib/contracts';

export default function CreateProfile({ onSuccess }) {
    const [name, setName] = useState('');
    
    // This hook initiates the transaction
    const { data: hash, writeContract, isPending, error } = useWriteContract();
    
    // --- FIX: This hook waits for the transaction to be confirmed on-chain ---
    // It provides a new `isLoading` state for the mining phase.
    const { isLoading: isConfirming } = useWaitForTransactionReceipt({
        hash,
        onSuccess: (data) => {
            console.log('Transaction confirmed:', data);
            // Call the parent's refetch function after success
            onSuccess();
        },
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        // The Pinata logic from your previous implementation would go here first.
        // For now, we call the contract directly.
        // const tokenUri = ... from Pinata upload ...
        writeContract({
            address: battleGameAddress,
            abi: battleGameAbi,
            functionName: 'createProfile',
            args: [name, "ipfs://YourDefaultImageCID"], // Use a placeholder URI
        });
    };
    
    // Combine the two loading states for the UI
    const isProcessing = isPending || isConfirming;
    
    const getButtonText = () => {
        if (isConfirming) return 'Mining Transaction...';
        if (isPending) return 'Confirm in Wallet...';
        return 'Create Profile & Get NFT';
    };

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-md text-center p-8 bg-secondary rounded-lg shadow-2xl animate-fade-in-up">
            <h2 className="font-press-start text-2xl mb-6 text-primary">Create Your Player Profile</h2>
            <p className="mb-4 text-text-light">This creates your on-chain identity and mints your first NFT!</p>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" required className="w-full p-3 bg-game-bg border-2 border-accent rounded-lg mb-4"/>
            <button type="submit" disabled={isProcessing} className="w-full px-4 py-3 font-press-start bg-primary text-white rounded-lg disabled:bg-gray-500">
                {getButtonText()}
            </button>
            {error && <p className="text-red-500 text-xs mt-2">{error.shortMessage}</p>}
        </form>
    );
}