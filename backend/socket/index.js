const { Server } = require('socket.io');

const initializeSocket = (server) => {
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    process.env.FRONTEND_URL
  ].filter(Boolean);

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Store connected clients
  const connectedClients = new Map();

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Join user-specific room for targeted updates
    socket.on('join-user-room', (userId) => {
      socket.join(`user-${userId}`);
      connectedClients.set(socket.id, userId);
      console.log(`User ${userId} joined their room`);
    });

    // Join admin room
    socket.on('join-admin-room', () => {
      socket.join('admin-room');
      console.log(`Admin joined admin room: ${socket.id}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      connectedClients.delete(socket.id);
      console.log(`Client disconnected: ${socket.id}`);
    });
  });

  // Helper methods to emit events
  io.emitProductUpdate = (product) => {
    io.emit('product-updated', product);
  };

  io.emitInventoryUpdate = (productId, quantity) => {
    io.emit('inventory-updated', { productId, quantity });
  };

  io.emitPriceUpdate = (productId, price) => {
    io.emit('price-updated', { productId, price });
  };

  io.emitLowStock = (product) => {
    io.to('admin-room').emit('low-stock-alert', product);
  };

  io.emitNewOrder = (order) => {
    io.to('admin-room').emit('new-order', order);
  };

  io.emitOrderStatusUpdate = (userId, order) => {
    io.to(`user-${userId}`).emit('order-status-updated', order);
  };

  return io;
};

module.exports = initializeSocket;
