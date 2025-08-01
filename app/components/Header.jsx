'use client';

import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';

export default function Header() {
  return (
    <header className="fixed top-0 left-0 w-full bg-secondary bg-opacity-80 backdrop-blur-sm z-50 p-4 border-b border-accent">
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo/Game Title */}
        <Link href="/">
          <h1 className="text-2xl font-press-start text-primary tracking-widest cursor-pointer hover:opacity-80 transition-opacity">
            Chainmon
          </h1>
        </Link>

        {/* RainbowKit Connect Button */}
        <div>
          <ConnectButton
            accountStatus={{
              smallScreen: 'avatar',
              largeScreen: 'full',
            }}
            showBalance={false}
          />
        </div>
      </div>
    </header>
  );
}