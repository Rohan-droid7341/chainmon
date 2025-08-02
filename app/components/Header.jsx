'use client';
import { useAccount, useReadContract } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { battleGameAddress, battleGameAbi } from '../../lib/contracts';
import Link from 'next/link';

const ProfileDisplay = () => {
    const { address } = useAccount();
    const { data: profile } = useReadContract({
        address: battleGameAddress,
        abi: battleGameAbi,
        functionName: 'getUserProfile',
        args: [address],
        query: { enabled: !!address }
    });

    if (!profile || !profile.exists) return null;

    return (
        <div className="flex items-center gap-3 bg-accent p-2 rounded-lg">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold">{profile.name.charAt(0)}</div>
            <div>
                <p className="font-bold text-sm leading-tight">{profile.name}</p>
                <p className="text-xs text-text-dark leading-tight">Lvl: {Number(profile.level)}</p>
            </div>
        </div>
    );
};

export default function Header() {
    const { isConnected } = useAccount();

    return (
        <header className="fixed top-0 left-0 w-full bg-secondary bg-opacity-80 backdrop-blur-sm z-50 p-4 border-b border-accent">
            <div className="container mx-auto flex justify-between items-center">
                <Link href="/">
                    <h1 className="text-2xl font-press-start text-primary tracking-widest cursor-pointer hover:opacity-80 transition-opacity">
                        Chainmon
                    </h1>
                </Link>
                <div className="flex items-center gap-4">
                    {isConnected && <ProfileDisplay />}
                    <ConnectButton accountStatus="avatar" />
                </div>
            </div>
        </header>
    );
}