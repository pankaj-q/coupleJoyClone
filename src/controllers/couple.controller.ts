import { Request, Response, NextFunction } from 'express';
import { coupleService } from '../services/couple.service';
import { z } from 'zod';

const createSchema = z.object({});

const joinSchema = z.object({
  inviteCode: z.string().length(8),
});

const updateSchema = z.object({
  relationshipStart: z.string().optional(),
  nickname: z.string().max(20).optional(),
});

export class CoupleController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const couple = await coupleService.create(req.user!.userId);
      res.status(201).json(couple);
    } catch (error) {
      next(error);
    }
  }

  async join(req: Request, res: Response, next: NextFunction) {
    try {
      const data = joinSchema.parse(req.body);
      const couple = await coupleService.join(req.user!.userId, data.inviteCode);
      res.json(couple);
    } catch (error) {
      next(error);
    }
  }

  async get(req: Request, res: Response, next: NextFunction) {
    try {
      const couple = await coupleService.get(req.user!.coupleId!);
      res.json(couple);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updateSchema.parse(req.body);
      const couple = await coupleService.update(req.user!.coupleId!, data);
      res.json(couple);
    } catch (error) {
      next(error);
    }
  }

  async end(req: Request, res: Response, next: NextFunction) {
    try {
      const couple = await coupleService.end(req.user!.coupleId!);
      res.json(couple);
    } catch (error) {
      next(error);
    }
  }

  async partner(req: Request, res: Response, next: NextFunction) {
    try {
      const partner = await coupleService.getPartner(
        req.user!.coupleId!,
        req.user!.userId
      );
      res.json(partner);
    } catch (error) {
      next(error);
    }
  }
}

export const coupleController = new CoupleController();
