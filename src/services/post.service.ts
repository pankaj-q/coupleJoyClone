import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { PostType } from '@prisma/client';

export interface CreatePostInput {
  coupleId: string;
  authorId: string;
  type: PostType;
  content?: string;
  imageUrls?: string[];
  ideaId?: string;
  emoji?: string;
}

export class PostService {
  async create(input: CreatePostInput) {
    const post = await prisma.post.create({
      data: {
        coupleId: input.coupleId,
        authorId: input.authorId,
        type: input.type,
        content: input.content,
        imageUrls: input.imageUrls || [],
        ideaId: input.ideaId,
        emoji: input.emoji,
      },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        reactions: {
          include: { user: { select: { id: true, name: true } } },
        },
        comments: {
          include: { author: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return post;
  }

  async list(coupleId: string, cursor?: string, limit = 20) {
    const posts = await prisma.post.findMany({
      where: { coupleId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        reactions: {
          include: { user: { select: { id: true, name: true } } },
        },
        comments: {
          include: { author: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'asc' },
          take: 3,
        },
      },
    });

    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, limit) : posts;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return { posts: items, nextCursor, hasMore };
  }

  async getById(postId: string, coupleId: string) {
    const post = await prisma.post.findFirst({
      where: { id: postId, coupleId },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        reactions: {
          include: { user: { select: { id: true, name: true } } },
        },
        comments: {
          include: { author: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!post) {
      throw new AppError(404, 'Post not found', 'POST_NOT_FOUND');
    }

    return post;
  }

  async delete(postId: string, userId: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new AppError(404, 'Post not found', 'POST_NOT_FOUND');
    }

    if (post.authorId !== userId) {
      throw new AppError(403, 'Not authorized to delete this post', 'FORBIDDEN');
    }

    await prisma.post.delete({ where: { id: postId } });
  }

  async addReaction(postId: string, userId: string, emoji: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { coupleId: true },
    });

    if (!post) {
      throw new AppError(404, 'Post not found', 'POST_NOT_FOUND');
    }

    const reaction = await prisma.postReaction.upsert({
      where: {
        postId_userId_emoji: { postId, userId, emoji },
      },
      update: {},
      create: { postId, userId, emoji },
    });

    return reaction;
  }

  async addComment(postId: string, userId: string, content: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { coupleId: true },
    });

    if (!post) {
      throw new AppError(404, 'Post not found', 'POST_NOT_FOUND');
    }

    const comment = await prisma.postComment.create({
      data: { postId, authorId: userId, content },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
      },
    });

    return comment;
  }
}

export const postService = new PostService();
