import { Request, Response, NextFunction } from 'express';
import { messageService } from '../services/message.service';
import { z } from 'zod';

const sendSchema = z.object({
  content: z.string().max(5000).optional(),
  type: z.enum(['TEXT', 'IMAGE', 'VOICE', 'SYSTEM']).default('TEXT'),
  imageUrl: z.string().url().optional(),
  replyToId: z.string().optional(),
});

export class MessageController {
  async send(req: Request, res: Response, next: NextFunction) {
    try {
      const data = sendSchema.parse(req.body);
      const message = await messageService.send({
        ...data,
        coupleId: req.user!.coupleId!,
        senderId: req.user!.userId,
      });
      res.status(201).json(message);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const cursor = req.query.cursor as string | undefined;
      const limit = parseInt(req.query.limit as string) || 50;
      const result = await messageService.list(
        req.user!.coupleId!,
        cursor,
        Math.min(limit, 100)
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async markRead(req: Request, res: Response, next: NextFunction) {
    try {
      await messageService.markAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  async markAllRead(req: Request, res: Response, next: NextFunction) {
    try {
      await messageService.markAllAsRead(req.user!.coupleId!, req.user!.userId);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await messageService.delete(req.params.id, req.user!.userId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export const messageController = new MessageController();
