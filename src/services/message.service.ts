import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { MessageType } from '@prisma/client';

export interface SendMessageInput {
  coupleId: string;
  senderId: string;
  type: MessageType;
  content?: string;
  imageUrl?: string;
  replyToId?: string;
}

export class MessageService {
  async send(input: SendMessageInput) {
    const message = await prisma.message.create({
      data: {
        coupleId: input.coupleId,
        senderId: input.senderId,
        type: input.type,
        content: input.content,
        imageUrl: input.imageUrl,
        replyToId: input.replyToId,
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
      },
    });

    return message;
  }

  async list(coupleId: string, cursor?: string, limit = 50) {
    const messages = await prisma.message.findMany({
      where: { coupleId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
      },
    });

    const hasMore = messages.length > limit;
    const items = hasMore ? messages.slice(0, limit) : messages;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return { messages: items.reverse(), nextCursor, hasMore };
  }

  async markAsRead(messageId: string) {
    const message = await prisma.message.update({
      where: { id: messageId },
      data: { readAt: new Date() },
    });

    return message;
  }

  async markAllAsRead(coupleId: string, userId: string) {
    await prisma.message.updateMany({
      where: {
        coupleId,
        senderId: { not: userId },
        readAt: null,
      },
      data: { readAt: new Date() },
    });
  }

  async delete(messageId: string, userId: string) {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new AppError(404, 'Message not found', 'MESSAGE_NOT_FOUND');
    }

    if (message.senderId !== userId) {
      throw new AppError(403, 'Not authorized to delete this message', 'FORBIDDEN');
    }

    await prisma.message.delete({ where: { id: messageId } });
  }
}

export const messageService = new MessageService();
