import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

export interface CreateMemoryInput {
  coupleId: string;
  postId?: string;
  title: string;
  description?: string;
  date: string;
  imageUrl?: string;
  emoji?: string;
}

export class MemoryService {
  async create(input: CreateMemoryInput) {
    const memory = await prisma.memory.create({
      data: {
        coupleId: input.coupleId,
        postId: input.postId,
        title: input.title,
        description: input.description,
        date: new Date(input.date),
        imageUrl: input.imageUrl,
        emoji: input.emoji,
      },
    });

    return memory;
  }

  async list(coupleId: string) {
    const memories = await prisma.memory.findMany({
      where: { coupleId },
      orderBy: { date: 'desc' },
      include: {
        post: {
          select: { id: true, type: true, imageUrls: true, content: true },
        },
      },
    });

    return memories;
  }

  async getById(memoryId: string, coupleId: string) {
    const memory = await prisma.memory.findFirst({
      where: { id: memoryId, coupleId },
      include: {
        post: {
          select: { id: true, type: true, imageUrls: true, content: true },
        },
      },
    });

    if (!memory) {
      throw new AppError(404, 'Memory not found', 'MEMORY_NOT_FOUND');
    }

    return memory;
  }

  async getRandom(coupleId: string) {
    const count = await prisma.memory.count({ where: { coupleId } });

    if (count === 0) return null;

    const skip = Math.floor(Math.random() * count);
    const memory = await prisma.memory.findFirst({
      where: { coupleId },
      skip,
      include: {
        post: {
          select: { id: true, type: true, imageUrls: true, content: true },
        },
      },
    });

    return memory;
  }

  async delete(memoryId: string, coupleId: string) {
    const memory = await prisma.memory.findFirst({
      where: { id: memoryId, coupleId },
    });

    if (!memory) {
      throw new AppError(404, 'Memory not found', 'MEMORY_NOT_FOUND');
    }

    await prisma.memory.delete({ where: { id: memoryId } });
  }
}

export const memoryService = new MemoryService();
