import { Request, Response, NextFunction } from 'express';
import { postService } from '../services/post.service';
import { z } from 'zod';

const createSchema = z.object({
  type: z.enum(['PHOTO', 'TEXT', 'IDEA', 'MEMORY', 'MILESTONE']),
  content: z.string().max(2000).optional(),
  imageUrls: z.array(z.string()).max(10).optional(),
  ideaId: z.string().optional(),
  emoji: z.string().optional(),
});

const reactionSchema = z.object({
  emoji: z.string().min(1).max(10),
});

const commentSchema = z.object({
  content: z.string().min(1).max(500),
});

export class PostController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createSchema.parse(req.body);
      const post = await postService.create({
        ...data,
        coupleId: req.user!.coupleId!,
        authorId: req.user!.userId,
        imageUrls: data.imageUrls || [],
      });
      res.status(201).json(post);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const cursor = req.query.cursor as string | undefined;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await postService.list(req.user!.coupleId!, cursor, Math.min(limit, 50));
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const post = await postService.getById(req.params.id, req.user!.coupleId!);
      res.json(post);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await postService.delete(req.params.id, req.user!.userId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async react(req: Request, res: Response, next: NextFunction) {
    try {
      const data = reactionSchema.parse(req.body);
      const reaction = await postService.addReaction(
        req.params.id,
        req.user!.userId,
        data.emoji
      );
      res.json(reaction);
    } catch (error) {
      next(error);
    }
  }

  async comment(req: Request, res: Response, next: NextFunction) {
    try {
      const data = commentSchema.parse(req.body);
      const comment = await postService.addComment(
        req.params.id,
        req.user!.userId,
        data.content
      );
      res.status(201).json(comment);
    } catch (error) {
      next(error);
    }
  }
}

export const postController = new PostController();
