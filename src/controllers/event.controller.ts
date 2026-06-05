import { Request, Response, NextFunction } from 'express';
import { eventService } from '../services/event.service';
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().min(1).max(100),
  date: z.string(),
  type: z.enum(['ANNIVERSARY', 'BIRTHDAY', 'FIRST_DATE', 'CUSTOM']).default('CUSTOM'),
  reminderDays: z.array(z.number()).default([7, 1]),
  emoji: z.string().optional(),
  note: z.string().max(500).optional(),
});

const updateSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  date: z.string().optional(),
  type: z.enum(['ANNIVERSARY', 'BIRTHDAY', 'FIRST_DATE', 'CUSTOM']).optional(),
  reminderDays: z.array(z.number()).optional(),
  emoji: z.string().optional(),
  note: z.string().max(500).optional(),
});

export class EventController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createSchema.parse(req.body);
      const event = await eventService.create({
        ...data,
        coupleId: req.user!.coupleId!,
      });
      res.status(201).json(event);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const includePast = req.query.includePast === 'true';
      const events = await eventService.list(req.user!.coupleId!, includePast);
      res.json(events);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await eventService.getById(req.params.id, req.user!.coupleId!);
      res.json(event);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updateSchema.parse(req.body);
      const event = await eventService.update(req.params.id, req.user!.coupleId!, data);
      res.json(event);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await eventService.delete(req.params.id, req.user!.coupleId!);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export const eventController = new EventController();
