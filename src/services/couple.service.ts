import { prisma } from '../config/database';
import { generateInviteCode } from '../utils/inviteCode';
import { calculateDistance } from '../utils/distance';
import { AppError } from '../middleware/errorHandler';

export class CoupleService {
  async create(userId: string) {
    const existingCouple = await prisma.couple.findFirst({
      where: {
        OR: [{ partner1Id: userId }, { partner2Id: userId }],
        status: 'ACTIVE',
      },
    });

    if (existingCouple) {
      throw new AppError(409, 'You are already in a couple', 'ALREADY_COUPLED');
    }

    let inviteCode = generateInviteCode();
    let codeExists = await prisma.couple.findUnique({ where: { inviteCode } });
    while (codeExists) {
      inviteCode = generateInviteCode();
      codeExists = await prisma.couple.findUnique({ where: { inviteCode } });
    }

    const couple = await prisma.couple.create({
      data: {
        partner1Id: userId,
        partner2Id: userId,
        inviteCode,
      },
    });

    await prisma.couple.update({
      where: { id: couple.id },
      data: { partner2Id: userId },
    });

    return couple;
  }

  async join(userId: string, inviteCode: string) {
    const couple = await prisma.couple.findUnique({
      where: { inviteCode },
    });

    if (!couple) {
      throw new AppError(404, 'Invalid invite code', 'INVITE_NOT_FOUND');
    }

    if (couple.status !== 'ACTIVE') {
      throw new AppError(400, 'This couple is no longer active', 'COUPLE_INACTIVE');
    }

    if (couple.partner1Id !== couple.partner2Id) {
      throw new AppError(400, 'This couple already has two partners', 'COUPLE_FULL');
    }

    if (couple.partner1Id === userId) {
      throw new AppError(400, 'You cannot join your own couple', 'SELF_JOIN');
    }

    const updated = await prisma.couple.update({
      where: { id: couple.id },
      data: { partner2Id: userId },
      include: {
        partner1: { select: { id: true, name: true, avatar: true } },
        partner2: { select: { id: true, name: true, avatar: true } },
      },
    });

    return updated;
  }

  async get(coupleId: string) {
    const couple = await prisma.couple.findUnique({
      where: { id: coupleId },
      include: {
        partner1: { select: { id: true, name: true, avatar: true, email: true } },
        partner2: { select: { id: true, name: true, avatar: true, email: true } },
        events: {
          where: { date: { gte: new Date() } },
          orderBy: { date: 'asc' },
          take: 5,
        },
        widgetData: true,
      },
    });

    if (!couple) {
      throw new AppError(404, 'Couple not found', 'COUPLE_NOT_FOUND');
    }

    const daysTogether = Math.floor(
      (Date.now() - couple.relationshipStart.getTime()) / (1000 * 60 * 60 * 24)
    );

    return { ...couple, daysTogether };
  }

  async update(
    coupleId: string,
    data: { relationshipStart?: string; nickname?: string }
  ) {
    const couple = await prisma.couple.update({
      where: { id: coupleId },
      data: {
        ...(data.relationshipStart && {
          relationshipStart: new Date(data.relationshipStart),
        }),
        ...(data.nickname && { nickname: data.nickname }),
      },
    });

    return couple;
  }

  async end(coupleId: string) {
    const couple = await prisma.couple.update({
      where: { id: coupleId },
      data: { status: 'ENDED' },
    });

    return couple;
  }

  async getPartner(coupleId: string, userId: string) {
    const couple = await prisma.couple.findUnique({
      where: { id: coupleId },
      select: { partner1Id: true, partner2Id: true },
    });

    if (!couple) {
      throw new AppError(404, 'Couple not found', 'COUPLE_NOT_FOUND');
    }

    const partnerId =
      couple.partner1Id === userId ? couple.partner2Id : couple.partner1Id;

    const partner = await prisma.user.findUnique({
      where: { id: partnerId },
      select: { id: true, name: true, avatar: true, email: true },
    });

    return partner;
  }
}

export const coupleService = new CoupleService();
