import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../config/database';

let io: Server;

export function setupSocket(httpServer: HTTPServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST'],
    },
    pingInterval: 10000,
    pingTimeout: 5000,
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const payload = verifyAccessToken(token as string);
      (socket as any).userId = payload.userId;
      (socket as any).coupleId = payload.coupleId;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId;
    const coupleId = (socket as any).coupleId;

    console.log(`[Socket] User ${userId} connected`);

    if (coupleId) {
      socket.join(`couple:${coupleId}`);
      socket.join(`user:${userId}`);

      socket.to(`couple:${coupleId}`).emit('partner:online', { userId });
    }

    socket.on('chat:message', async (data) => {
      try {
        const message = await prisma.message.create({
          data: {
            coupleId,
            senderId: userId,
            content: data.content,
            type: data.type || 'TEXT',
            imageUrl: data.imageUrl,
            replyToId: data.replyToId,
          },
          include: {
            sender: { select: { id: true, name: true, avatar: true } },
          },
        });

        io.to(`couple:${coupleId}`).emit('chat:message', message);
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('chat:typing', (isTyping: boolean) => {
      socket.to(`couple:${coupleId}`).emit('chat:typing', {
        userId,
        isTyping,
      });
    });

    socket.on('chat:read', async (messageId: string) => {
      await prisma.message.update({
        where: { id: messageId },
        data: { readAt: new Date() },
      });

      io.to(`couple:${coupleId}`).emit('chat:read', {
        messageId,
        userId,
      });
    });

    socket.on('post:new', async (data) => {
      io.to(`couple:${coupleId}`).emit('post:new', data);
    });

    socket.on('post:react', async (data) => {
      io.to(`couple:${coupleId}`).emit('post:react', data);
    });

    socket.on('question:answered', async (data) => {
      io.to(`couple:${coupleId}`).emit('question:answered', data);
    });

    socket.on('event:created', async (data) => {
      io.to(`couple:${coupleId}`).emit('event:created', data);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] User ${userId} disconnected`);
      socket.to(`couple:${coupleId}`).emit('partner:offline', { userId });
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}
