import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.DEV
  ? 'http://localhost:4000'
  : 'https://restaurent-server-qpp3.onrender.com';

export const useSocket = (onOrderUpdate?: (data: any) => void) => {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('⚡ Connected to Socket.io server:', socket.id);
    });

    if (onOrderUpdate) {
      socket.on('order:created', (data) => {
        window.dispatchEvent(new CustomEvent('order-updated'));
        onOrderUpdate(data);
      });
      socket.on('order:updated', (data) => {
        window.dispatchEvent(new CustomEvent('order-updated'));
        onOrderUpdate(data);
      });
      socket.on('order-updated', (data) => {
        window.dispatchEvent(new CustomEvent('order-updated'));
        onOrderUpdate(data);
      });
    }

    return () => {
      socket.disconnect();
    };
  }, [onOrderUpdate]);

  return socketRef.current;
};
