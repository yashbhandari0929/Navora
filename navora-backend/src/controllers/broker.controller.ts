import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper to resolve the correct Broker UUID from the authenticated User's email
export const getCurrentBroker = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;
  const broker = await prisma.broker.findUnique({ where: { email: user.email } });
  return broker;
};

export const getAllBrokers = async (req: Request, res: Response): Promise<void> => {
  try {
    const brokers = await prisma.broker.findMany();
    res.json({ success: true, data: brokers });
  } catch (error) {
    console.error('Failed to fetch brokers:', error);
    res.status(500).json({ success: false, error: 'SERVER_ERROR' });
  }
};

export const getBrokerQuotations = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const broker = await getCurrentBroker(userId);
    if (!broker) {
      res.status(404).json({ success: false, error: { message: 'Broker profile not found' } });
      return;
    }

    const quotations = await prisma.brokerQuotation.findMany({
      where: { brokerId: broker.id },
      include: {
        rfq: {
          include: { procurementRequest: true }
        },
        vessel: true,
        broker: true,
        negotiations: true
      },
      orderBy: { submittedAt: 'desc' }
    });

    res.json({ success: true, data: quotations });
  } catch (error) {
    console.error('Error fetching broker quotations:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch quotations' } });
  }
};

export const getBrokerContracts = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const broker = await getCurrentBroker(userId);
    if (!broker) {
      res.status(404).json({ success: false, error: { message: 'Broker profile not found' } });
      return;
    }

    const contracts = await prisma.tender.findMany({
      where: {
        selectedBrokerId: broker.id,
        status: 'APPROVED'
      },
      include: {
        rfq: true,
        vessel: true,
        procurementRequest: true,
        broker: true,
        brokerQuotation: {
          include: {
            negotiations: true
          }
        }
      },
      orderBy: { approvedAt: 'desc' }
    });

    res.json({ success: true, data: contracts });
  } catch (error) {
    console.error('Error fetching broker contracts:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch contracts' } });
  }
};

export const getBrokerNegotiations = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const broker = await getCurrentBroker(userId);
    if (!broker) {
      res.status(404).json({ success: false, error: { message: 'Broker profile not found' } });
      return;
    }

    const negotiations = await prisma.negotiation.findMany({
      where: {
        brokerQuotation: {
          brokerId: broker.id
        }
      },
      include: {
        rfq: {
          include: { procurementRequest: true }
        },
        brokerQuotation: {
          include: {
            vessel: true,
            broker: true
          }
        },
        messages: {
          orderBy: { timestamp: 'desc' },
          take: 1
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Append chartering user data if necessary
    // Assuming chartering officer is rfq.createdBy
    const result = await Promise.all(negotiations.map(async (n) => {
      const charteringUser = await prisma.user.findUnique({ where: { id: n.rfq.createdBy } });
      return {
        ...n,
        charteringUser: charteringUser ? { id: charteringUser.id, name: charteringUser.name, email: charteringUser.email } : null
      };
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching broker negotiations:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch negotiations' } });
  }
};
