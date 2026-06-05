import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { QuestionCategory, QuestionSource } from '@prisma/client';

const SYSTEM_QUESTIONS: { question: string; category: QuestionCategory }[] = [
  { question: "What made you smile today?", category: "GRATITUDE" },
  { question: "What's one thing you love about me?", category: "ROMANCE" },
  { question: "If we could go anywhere tomorrow, where would it be?", category: "FUTURE" },
  { question: "What's a memory that always makes you laugh?", category: "FUN" },
  { question: "What's something you've always wanted to try together?", category: "FUTURE" },
  { question: "What's your favorite way I show you love?", category: "ROMANCE" },
  { question: "What's a dream you're excited about?", category: "DEEP" },
  { question: "Rate our week together out of 10 — why?", category: "FUN" },
  { question: "What's something new you learned about yourself recently?", category: "DEEP" },
  { question: "What's a small thing I did recently that meant a lot?", category: "GRATITUDE" },
  { question: "Describe our relationship in one word today.", category: "DEEP" },
  { question: "What's a song that reminds you of us?", category: "ROMANCE" },
  { question: "If you had a superpower for a day, what would it be?", category: "FUN" },
  { question: "What's something you want us to accomplish this year?", category: "FUTURE" },
  { question: "What are you grateful for about us right now?", category: "GRATITUDE" },
  { question: "What's your favorite physical feature of mine?", category: "ROMANCE" },
  { question: "What's a fear you have that you haven't shared?", category: "DEEP" },
  { question: "What movie should we watch together next?", category: "FUN" },
  { question: "Where do you see us in 5 years?", category: "FUTURE" },
  { question: "What's a moment you felt truly loved by me?", category: "ROMANCE" },
];

export class QuestionService {
  async getOrCreateToday(coupleId: string) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    let question = await prisma.dailyQuestion.findFirst({
      where: {
        coupleId,
        date: { gte: startOfDay, lte: endOfDay },
      },
      include: {
        answers: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
        },
      },
    });

    if (!question) {
      const dayOfYear = Math.floor(
        (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
      );
      const qIndex = dayOfYear % SYSTEM_QUESTIONS.length;
      const q = SYSTEM_QUESTIONS[qIndex];

      question = await prisma.dailyQuestion.create({
        data: {
          coupleId,
          question: q.question,
          category: q.category,
          date: new Date(),
          createdBy: 'SYSTEM',
        },
        include: {
          answers: {
            include: { user: { select: { id: true, name: true, avatar: true } } },
          },
        },
      });
    }

    return question;
  }

  async history(coupleId: string, limit = 30, cursor?: string) {
    const questions = await prisma.dailyQuestion.findMany({
      where: { coupleId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { date: 'desc' },
      include: {
        answers: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
        },
      },
    });

    const hasMore = questions.length > limit;
    const items = hasMore ? questions.slice(0, limit) : questions;

    return { questions: items, hasMore };
  }

  async submitAnswer(questionId: string, userId: string, answer: string, emoji?: string) {
    const question = await prisma.dailyQuestion.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      throw new AppError(404, 'Question not found', 'QUESTION_NOT_FOUND');
    }

    const existing = await prisma.dailyAnswer.findUnique({
      where: { questionId_userId: { questionId, userId } },
    });

    if (existing) {
      return prisma.dailyAnswer.update({
        where: { id: existing.id },
        data: { answer, emoji },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      });
    }

    return prisma.dailyAnswer.create({
      data: { questionId, userId, answer, emoji },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });
  }

  async submitCustomQuestion(coupleId: string, userId: string, question: string, category: QuestionCategory = 'ROMANCE') {
    const q = await prisma.dailyQuestion.create({
      data: {
        coupleId,
        question,
        category,
        date: new Date(),
        createdBy: 'PARTNER',
      },
    });

    return q;
  }
}

export const questionService = new QuestionService();
