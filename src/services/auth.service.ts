import { prisma } from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  TokenPayload,
} from '../utils/jwt';
import { AppError } from '../middleware/errorHandler';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      throw new AppError(409, 'Email already registered', 'EMAIL_EXISTS');
    }

    const passwordHash = await hashPassword(input.password);

    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        name: input.name,
      },
    });

    const payload: TokenPayload = { userId: user.id };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar },
      accessToken,
      refreshToken,
    };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const couple = await prisma.couple.findFirst({
      where: {
        OR: [{ partner1Id: user.id }, { partner2Id: user.id }],
        status: 'ACTIVE',
      },
    });

    const payload: TokenPayload = {
      userId: user.id,
      coupleId: couple?.id,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        dateOfBirth: user.dateOfBirth,
      },
      couple: couple
        ? {
            id: couple.id,
            partner1Id: couple.partner1Id,
            partner2Id: couple.partner2Id,
            relationshipStart: couple.relationshipStart,
            status: couple.status,
          }
        : null,
      accessToken,
      refreshToken,
    };
  }

  async refresh(token: string) {
    try {
      const payload = verifyRefreshToken(token);
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
      });

      if (!user) {
        throw new AppError(401, 'User not found', 'USER_NOT_FOUND');
      }

      const couple = await prisma.couple.findFirst({
        where: {
          OR: [{ partner1Id: user.id }, { partner2Id: user.id }],
          status: 'ACTIVE',
        },
      });

      const newPayload: TokenPayload = {
        userId: user.id,
        coupleId: couple?.id,
      };

      return {
        accessToken: generateAccessToken(newPayload),
        refreshToken: generateRefreshToken(newPayload),
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(401, 'Invalid refresh token', 'INVALID_REFRESH');
    }
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        dateOfBirth: true,
        timezone: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    }

    return user;
  }

  async updateProfile(userId: string, data: { name?: string; avatar?: string; dateOfBirth?: string }) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.avatar && { avatar: data.avatar }),
        ...(data.dateOfBirth && { dateOfBirth: new Date(data.dateOfBirth) }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        dateOfBirth: true,
      },
    });

    return user;
  }
}

export const authService = new AuthService();
