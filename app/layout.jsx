import { Providers } from "./providers";
import "./globals.css";
import '@rainbow-me/rainbowkit/styles.css'; // <-- IMPORT RAINBOWKIT STYLES

export const metadata = {
  title: "Chainmon Game",
  description: "Mint, battle, and trade your Chainmon NFTs!",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {/* Your existing layout */}
          <div className="min-h-screen bg-game-bg">
            <header className="absolute top-0 left-0 w-full p-4 z-10">
              <h1 className="text-2xl font-press-start text-primary tracking-widest">
                Chainmon
              </h1>
            </header>
            <main>{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}