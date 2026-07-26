import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.DEV
  ? 'http://localhost:4000'
  : 'https://restaurent-server-qpp3.onrender.com';

export const useSocket = (onOrderUpdate?: (data: any) => void) => {
  const socketRef = useRef<Socket | null>(null);
  const cbRef = useRef(onOrderUpdate);
  cbRef.current = onOrderUpdate;

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
    });

    socketRef.current = socket;

    const handleOrderEvent = (data: any) => {
      if (cbRef.current) {
        cbRef.current(data);
      }
    };

    socket.on('order:created', handleOrderEvent);
    socket.on('order:updated', handleOrderEvent);
    socket.on('waiter:called', (data: any) => {
      if (cbRef.current) {
        cbRef.current({ event: 'waiter-called', ...data });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return socketRef.current;
};
