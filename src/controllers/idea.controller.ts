import { Request, Response, NextFunction } from 'express';
import { ideaService } from '../services/idea.service';
import { IdeaCategory } from '@prisma/client';

export class IdeaController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const category = req.query.category as IdeaCategory | undefined;
      const season = req.query.season as string | undefined;
      const ideas = await ideaService.list(category, season);
      res.json(ideas);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const idea = await ideaService.getById(req.params.id);
      res.json(idea);
    } catch (error) {
      next(error);
    }
  }

  async categories(_req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await ideaService.getCategories();
      res.json(categories);
    } catch (error) {
      next(error);
    }
  }
}

export const ideaController = new IdeaController();
