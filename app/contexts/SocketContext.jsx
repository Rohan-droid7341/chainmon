'use client';

import { createContext, useContext, useEffect } from 'react';
import { io } from 'socket.io-client';

// --- THE FIX: Create the socket instance OUTSIDE of the component ---
// This ensures that this line of code is only ever run ONCE for the entire application.
// We use a check to prevent it from trying to run on the server during server-side rendering.
const socket = typeof window !== 'undefined' ? io() : null;

const SocketContext = createContext(socket);

// This is a custom hook to make accessing the socket easier in other components.
export const useSocket = () => {
  return useContext(SocketContext);
};

// The provider's only job now is to provide the single socket instance to its children.
// It no longer creates or cleans up the socket.
export const SocketProvider = ({ children }) => {
  // This useEffect is for debugging and can be removed later.
  // It helps you see when the socket connects or disconnects in the BROWSER console.
  useEffect(() => {
    if (socket) {
      socket.on('connect', () => {
        console.log('[SocketContext] Connected to server with ID:', socket.id);
      });

      socket.on('disconnect', () => {
        console.log('[SocketContext] Disconnected from server.');
      });

      // Cleanup listeners on unmount
      return () => {
        socket.off('connect');
        socket.off('disconnect');
      };
    }
  }, []);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};