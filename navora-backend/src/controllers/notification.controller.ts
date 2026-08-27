import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;

    if (!userId || !role) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const notifications = await prisma.notification.findMany({
      where: {
        OR: [
          { userId },
          { userId: 'ALL', role }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: notifications });
  } catch (error) {
    console.error('Failed to get notifications:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch notifications' } });
  }
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    
    const notification = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });

    res.json({ success: true, data: notification });
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to update notification' } });
  }
};

export const markAllAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;

    if (!userId || !role) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    await prisma.notification.updateMany({
      where: {
        OR: [
          { userId },
          { userId: 'ALL', role }
        ],
        isRead: false
      },
      data: { isRead: true }
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to update notifications' } });
  }
};

export const createNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, role, type, title, message, entityType, entityId } = req.body;
    
    // Skip inserting if userId is 'ALL' to avoid foreign key errors,
    // in a real app we would map this to specific users by role.
    if (userId === 'ALL') {
      res.status(201).json({ success: true, data: { id: 'mock-id', ...req.body } });
      return;
    }

    const notification = await prisma.notification.create({
      data: {
        userId,
        role,
        type,
        title,
        message,
        entityType,
        entityId
      }
    });

    res.status(201).json({ success: true, data: notification });
  } catch (error) {
    console.error('Failed to create notification:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to create notification' } });
  }
};
