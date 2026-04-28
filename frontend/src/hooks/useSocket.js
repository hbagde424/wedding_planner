import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useSelector, useDispatch } from 'react-redux';
import { addMessage, setUnreadCount as setChatUnread } from '../redux/slices/chatSlice';
import { addNotification, setUnreadCount } from '../redux/slices/notificationSlice';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socketInstance = null;

export const useSocket = () => {
  const { accessToken, isAuthenticated } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    if (!socketInstance) {
      socketInstance = io(SOCKET_URL, {
        auth: { token: accessToken },
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });
    }

    socketRef.current = socketInstance;

    socketInstance.on('connect', () => setConnected(true));
    socketInstance.on('disconnect', () => setConnected(false));
    socketInstance.on('new_message', (message) => {
      dispatch(addMessage({ roomId: message.chatRoomId, message }));
    });
    socketInstance.on('unread_count', ({ count }) => {
      dispatch(setUnreadCount(count));
    });
    socketInstance.on('booking_request', (data) => {
      dispatch(addNotification({
        _id: Date.now().toString(),
        title: 'New Booking Request',
        message: `${data.clientName} requested booking for ${data.serviceType}`,
        type: 'booking_request',
        isRead: false,
        createdAt: new Date().toISOString(),
      }));
    });

    return () => {
      socketInstance?.off('connect');
      socketInstance?.off('disconnect');
      socketInstance?.off('new_message');
      socketInstance?.off('unread_count');
      socketInstance?.off('booking_request');
    };
  }, [isAuthenticated, accessToken, dispatch]);

  const emit = (event, data) => socketRef.current?.emit(event, data);
  const joinRoom = (receiverId) => emit('join_room', { receiverId });
  const sendTyping = (receiverId) => emit('typing', { receiverId });
  const stopTyping = (receiverId) => emit('stop_typing', { receiverId });

  return { socket: socketRef.current, connected, emit, joinRoom, sendTyping, stopTyping };
};
