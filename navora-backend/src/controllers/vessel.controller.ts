import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllVessels = async (req: Request, res: Response): Promise<void> => {
  try {
    const vessels = await prisma.vessel.findMany({
      include: {
        broker: true
      }
    });
    res.json({ success: true, data: vessels });
  } catch (error) {
    console.error('Failed to fetch vessels:', error);
    res.status(500).json({ success: false, error: 'SERVER_ERROR' });
  }
};
