import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export const useSocket = (onReminder) => {
  const { token } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return undefined;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('reminder', (payload) => {
      toast(payload.message, { icon: '⏰' });
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Mentor AI', { body: payload.message });
      }
      onReminder?.(payload);
    });

    return () => {
      socket.disconnect();
    };
  }, [token, onReminder]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  return socketRef;
};
