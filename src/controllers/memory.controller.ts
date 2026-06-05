import { Request, Response, NextFunction } from 'express';
import { memoryService } from '../services/memory.service';
import { z } from 'zod';

const createSchema = z.object({
  postId: z.string().optional(),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  date: z.string(),
  imageUrl: z.string().url().optional(),
  emoji: z.string().optional(),
});

export class MemoryController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createSchema.parse(req.body);
      const memory = await memoryService.create({
        ...data,
        coupleId: req.user!.coupleId!,
      });
      res.status(201).json(memory);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const memories = await memoryService.list(req.user!.coupleId!);
      res.json(memories);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const memory = await memoryService.getById(req.params.id, req.user!.coupleId!);
      res.json(memory);
    } catch (error) {
      next(error);
    }
  }

  async random(req: Request, res: Response, next: NextFunction) {
    try {
      const memory = await memoryService.getRandom(req.user!.coupleId!);
      res.json(memory);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await memoryService.delete(req.params.id, req.user!.coupleId!);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export const memoryController = new MemoryController();
