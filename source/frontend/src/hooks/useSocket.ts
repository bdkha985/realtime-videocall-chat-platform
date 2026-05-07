import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = '/';

export const useSocket = (currentUser: any) => {

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {

    if (!currentUser || !currentUser._id) return;

    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      console.log('Đã kết nối Socket Server:', socketRef.current?.id);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        console.log('Đã ngắt kết nối Socket Server');
      }
    };
  }, [currentUser?._id]);

  return socketRef.current;
};
