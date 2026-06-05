import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { EventType } from '@prisma/client';

export interface CreateEventInput {
  coupleId: string;
  title: string;
  date: string;
  type: EventType;
  reminderDays?: number[];
  emoji?: string;
  note?: string;
}

export class EventService {
  async create(input: CreateEventInput) {
    const event = await prisma.event.create({
      data: {
        coupleId: input.coupleId,
        title: input.title,
        date: new Date(input.date),
        type: input.type,
        reminderDays: input.reminderDays || [7, 1],
        emoji: input.emoji,
        note: input.note,
      },
    });

    return event;
  }

  async list(coupleId: string, includePast = false) {
    const events = await prisma.event.findMany({
      where: {
        coupleId,
        ...(includePast ? {} : { date: { gte: new Date() } }),
      },
      orderBy: { date: 'asc' },
    });

    return events;
  }

  async getById(eventId: string, coupleId: string) {
    const event = await prisma.event.findFirst({
      where: { id: eventId, coupleId },
    });

    if (!event) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }

    return event;
  }

  async update(
    eventId: string,
    coupleId: string,
    data: {
      title?: string;
      date?: string;
      type?: EventType;
      reminderDays?: number[];
      emoji?: string;
      note?: string;
    }
  ) {
    const event = await prisma.event.findFirst({
      where: { id: eventId, coupleId },
    });

    if (!event) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.date && { date: new Date(data.date) }),
        ...(data.type && { type: data.type }),
        ...(data.reminderDays && { reminderDays: data.reminderDays }),
        ...(data.emoji !== undefined && { emoji: data.emoji }),
        ...(data.note !== undefined && { note: data.note }),
      },
    });

    return updated;
  }

  async delete(eventId: string, coupleId: string) {
    const event = await prisma.event.findFirst({
      where: { id: eventId, coupleId },
    });

    if (!event) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }

    await prisma.event.delete({ where: { id: eventId } });
  }
}

export const eventService = new EventService();
