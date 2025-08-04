import React, { createContext } from 'react';
import io from 'socket.io-client';

// Khởi tạo kết nối socket đến server với options
const socket = io('http://localhost:5001', {
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
  timeout: 20000,
});

// Add connection event listeners for debugging
socket.on('connect', () => {
  console.log('Socket connected:', socket.id);
});

socket.on('disconnect', (reason) => {
  console.log('Socket disconnected:', reason);
});

socket.on('connect_error', (error) => {
  console.error('Socket connection error:', error);
});

const SocketContext = createContext({ socket: null });

export const SocketProvider = ({ children }) => {
    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};

// Hook để sử dụng socket với user registration
export const useSocket = () => {
    return socket;
};

export default SocketContext;