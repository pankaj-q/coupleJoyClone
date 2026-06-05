import { Request, Response, NextFunction } from 'express';
import { questionService } from '../services/question.service';
import { z } from 'zod';

const answerSchema = z.object({
  answer: z.string().min(1).max(1000),
  emoji: z.string().optional(),
});

const customSchema = z.object({
  question: z.string().min(1).max(500),
  category: z.enum(['ROMANCE', 'FUN', 'DEEP', 'FUTURE', 'GRATITUDE']).default('ROMANCE'),
});

export class QuestionController {
  async today(req: Request, res: Response, next: NextFunction) {
    try {
      const question = await questionService.getOrCreateToday(req.user!.coupleId!);
      res.json(question);
    } catch (error) {
      next(error);
    }
  }

  async history(req: Request, res: Response, next: NextFunction) {
    try {
      const cursor = req.query.cursor as string | undefined;
      const limit = parseInt(req.query.limit as string) || 30;
      const result = await questionService.history(
        req.user!.coupleId!,
        Math.min(limit, 100),
        cursor
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async answer(req: Request, res: Response, next: NextFunction) {
    try {
      const data = answerSchema.parse(req.body);
      const answer = await questionService.submitAnswer(
        req.params.id,
        req.user!.userId,
        data.answer,
        data.emoji
      );
      res.json(answer);
    } catch (error) {
      next(error);
    }
  }

  async custom(req: Request, res: Response, next: NextFunction) {
    try {
      const data = customSchema.parse(req.body);
      const question = await questionService.submitCustomQuestion(
        req.user!.coupleId!,
        req.user!.userId,
        data.question,
        data.category
      );
      res.status(201).json(question);
    } catch (error) {
      next(error);
    }
  }
}

export const questionController = new QuestionController();
