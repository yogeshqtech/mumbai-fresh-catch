import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

// In production, use same origin. In development, use env variable or localhost
const SOCKET_URL = import.meta.env.PROD
  ? window.location.origin
  : (import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001');

export const useSocket = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);

      // Join user-specific room if authenticated
      if (isAuthenticated && user?.id) {
        socket.emit('join-user-room', user.id);
      }

      // Join admin room if admin
      if (isAdmin) {
        socket.emit('join-admin-room');
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user?.id, isAdmin]);

  // Subscribe to product updates
  const onProductUpdate = useCallback((callback) => {
    if (socketRef.current) {
      socketRef.current.on('product-updated', callback);
      return () => socketRef.current?.off('product-updated', callback);
    }
  }, []);

  // Subscribe to inventory updates
  const onInventoryUpdate = useCallback((callback) => {
    if (socketRef.current) {
      socketRef.current.on('inventory-updated', callback);
      return () => socketRef.current?.off('inventory-updated', callback);
    }
  }, []);

  // Subscribe to price updates
  const onPriceUpdate = useCallback((callback) => {
    if (socketRef.current) {
      socketRef.current.on('price-updated', callback);
      return () => socketRef.current?.off('price-updated', callback);
    }
  }, []);

  // Subscribe to order status updates (for customers)
  const onOrderStatusUpdate = useCallback((callback) => {
    if (socketRef.current) {
      socketRef.current.on('order-status-updated', callback);
      return () => socketRef.current?.off('order-status-updated', callback);
    }
  }, []);

  // Subscribe to new order notifications (for admin)
  const onNewOrder = useCallback((callback) => {
    if (socketRef.current) {
      socketRef.current.on('new-order', callback);
      return () => socketRef.current?.off('new-order', callback);
    }
  }, []);

  // Subscribe to low stock alerts (for admin)
  const onLowStock = useCallback((callback) => {
    if (socketRef.current) {
      socketRef.current.on('low-stock-alert', callback);
      return () => socketRef.current?.off('low-stock-alert', callback);
    }
  }, []);

  return {
    socket: socketRef.current,
    onProductUpdate,
    onInventoryUpdate,
    onPriceUpdate,
    onOrderStatusUpdate,
    onNewOrder,
    onLowStock
  };
};

export default useSocket;
