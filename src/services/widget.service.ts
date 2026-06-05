import { prisma } from '../config/database';
import { calculateDistance } from '../utils/distance';

export class WidgetService {
  async getWidgetData(coupleId: string) {
    const couple = await prisma.couple.findUnique({
      where: { id: coupleId },
      include: {
        partner1: { select: { id: true, name: true, avatar: true } },
        partner2: { select: { id: true, name: true, avatar: true } },
      },
    });

    if (!couple) return null;

    const daysTogether = Math.floor(
      (Date.now() - couple.relationshipStart.getTime()) / (1000 * 60 * 60 * 24)
    );

    const nextEvent = await prisma.event.findFirst({
      where: {
        coupleId,
        date: { gte: new Date() },
      },
      orderBy: { date: 'asc' },
    });

    const memory = await this.getRandomMemory(coupleId);

    const question = await this.getTodaysQuestion(coupleId);

    return {
      daysTogether,
      nextEvent,
      memoryOfDay: memory,
      questionOfDay: question,
      coupleName: couple.nickname || `${couple.partner1.name} & ${couple.partner2.name}`,
      partner1: couple.partner1,
      partner2: couple.partner2,
    };
  }

  private async getRandomMemory(coupleId: string) {
    const count = await prisma.memory.count({ where: { coupleId } });
    if (count === 0) return null;

    const skip = Math.floor(Math.random() * count);
    return prisma.memory.findFirst({
      where: { coupleId },
      skip,
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        emoji: true,
        date: true,
      },
    });
  }

  private async getTodaysQuestion(coupleId: string) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.dailyQuestion.findFirst({
      where: {
        coupleId,
        date: { gte: startOfDay, lte: endOfDay },
      },
      select: {
        id: true,
        question: true,
        category: true,
        answers: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
        },
      },
    });
  }
}

export const widgetService = new WidgetService();
