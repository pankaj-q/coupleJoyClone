import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { IdeaCategory, Difficulty } from '@prisma/client';

export class IdeaService {
  async list(category?: IdeaCategory, season?: string) {
    const where: any = {};
    if (category) where.category = category;
    if (season) where.season = season;

    const ideas = await prisma.idea.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return ideas;
  }

  async getById(ideaId: string) {
    const idea = await prisma.idea.findUnique({ where: { id: ideaId } });

    if (!idea) {
      throw new AppError(404, 'Idea not found', 'IDEA_NOT_FOUND');
    }

    return idea;
  }

  async getCategories() {
    const categories = await prisma.idea.groupBy({
      by: ['category'],
      _count: { id: true },
    });

    return categories.map((c) => ({
      category: c.category,
      count: c._count.id,
    }));
  }
}

export const ideaService = new IdeaService();
