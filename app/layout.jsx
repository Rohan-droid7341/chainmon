import { Providers } from "./providers"; // Import the client component
import Header from "./components/Header";
import { SocketProvider } from "./contexts/SocketContext";
import "./globals.css";
import '@rainbow-me/rainbowkit/styles.css';


// This is a Server Component.
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* The Providers component creates the client-side boundary */}
        <Providers>
          <SocketProvider>
            <Header />
            <main className="pt-24">
              {children}
            </main>
          </SocketProvider>
        </Providers>
      </body>
    </html>
  );
}