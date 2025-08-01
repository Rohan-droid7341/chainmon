import { Providers } from "./providers";
import Header from "./components/Header"; // <-- Import the new Header
import "./globals.css";
import '@rainbow-me/rainbowkit/styles.css';
import { SocketProvider } from './contexts/SocketContext';

export const metadata = {
  title: "Chainmon Game",
  description: "Mint, battle, and trade your Chainmon NFTs!",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <SocketProvider>
          <Header /> {/* <-- Render the Header component here */}
          {/* We add padding to the top of the main content to prevent it from being hidden by the fixed header */}
          <main className="pt-24">
            {children}
          </main>
          </SocketProvider>
        </Providers>
      </body>
    </html>
  );
}