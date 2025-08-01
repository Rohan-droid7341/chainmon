'use client';

import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { characterNFTAddress, characterNFTAbi } from '../../lib/CharacterNFT';

export default function MintCharacter({ onMinted }) {
  const { data: hash, error, isPending, writeContract } = useWriteContract();

  // The function that will be called when the button is clicked
  function mint() {
    writeContract({
      address: characterNFTAddress,
      abi: characterNFTAbi,
      functionName: 'mintCharacter',
    });
  }

  // useWaitForTransactionReceipt waits for the transaction to be mined.
  // We can use its `isSuccess` status to trigger the onMinted callback.
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
      onSuccess(data) {
        console.log('Mint successful!', data);
        onMinted(); // Tell the parent component that minting is done
      },
    });

  return (
    <div className="text-center animate-fade-in-up">
      <h2 className="text-3xl font-press-start text-primary">Create Your Profile</h2>
      <p className="mt-4 text-text-light max-w-md mx-auto">
        To join the battle, you must first mint your unique Character NFT.
        This is a one-time action that creates your profile on the blockchain.
      </p>

      <div className="mt-12">
        <button
          onClick={mint}
          disabled={isPending || isConfirming}
          className="px-10 py-5 font-press-start text-lg bg-primary text-white rounded-lg shadow-lg hover:bg-red-700 transition-transform transform hover:scale-105 disabled:bg-gray-500 disabled:cursor-not-allowed animate-pulse-glow"
        >
          {isPending && 'Confirm in wallet...'}
          {isConfirming && 'Minting your character...'}
          {!isPending && !isConfirming && 'Mint Character NFT'}
        </button>
      </div>

      {hash && <p className="mt-4 text-sm text-text-dark">Transaction sent: {hash.substring(0, 10)}...</p>}
      {isConfirmed && <p className="mt-4 text-lg text-green-400">Success! Your character has been minted.</p>}
      {error && <p className="mt-4 text-lg text-red-500">Error: {error.shortMessage || error.message}</p>}
    </div>
  );
}