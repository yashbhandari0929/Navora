import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getNegotiations = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const userRole = req.user?.role;
    
    let whereClause: any = {};
    if (userRole === 'SHIPBROKER' && userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        const broker = await prisma.broker.findUnique({ where: { email: user.email } });
        if (broker) {
          whereClause = { brokerQuotation: { brokerId: broker.id } };
        }
      }
    } else if (userRole === 'CHARTERING_OFFICER' || userRole === 'CHARTERING_MANAGER') {
      // Allow chartering to see all or filter by their RFQs if needed
    }

    const negotiations = await prisma.negotiation.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' }
        },
        rfq: true,
        brokerQuotation: {
          include: {
            broker: true,
            vessel: true
          }
        }
      }
    });

    const result = await Promise.all(negotiations.map(async (n) => {
      const charteringUser = await prisma.user.findUnique({ where: { id: n.rfq.createdBy } });
      return {
        ...n,
        charteringUser: charteringUser ? { id: charteringUser.id, name: charteringUser.name, email: charteringUser.email } : null
      };
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Failed to get negotiations:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch negotiations' } });
  }
};

export const addNegotiationMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    const userRole = req.user?.role;
    if (!userId || !userRole) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const { message, quoted_rate } = req.body;

    const newMessage = await prisma.negotiationMessage.create({
      data: {
        negotiationId: id,
        senderId: userId,
        senderRole: userRole,
        message,
        quotedRate: quoted_rate
      }
    });

    // Update current quote on the negotiation if provided
    const updateData: any = { status: 'COUNTEROFFER' };
    if (quoted_rate !== undefined) {
      updateData.currentQuote = quoted_rate;
    }

    await prisma.negotiation.update({
      where: { id },
      data: updateData
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'Negotiation',
        entityId: id,
        action: 'NEGOTIATION_MESSAGE_SENT',
        performedBy: userId
      }
    });

    res.status(201).json({ success: true, data: newMessage });
  } catch (error) {
    console.error('Failed to add message:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to add message' } });
  }
};

export const updateNegotiationStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const { status, final_quote } = req.body;
    
    const updateData: any = { status };
    if (final_quote !== undefined) updateData.finalQuote = final_quote;
    if (status === 'AGREED') updateData.completedAt = new Date();

    const updated = await prisma.negotiation.update({
      where: { id },
      data: updateData
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'Negotiation',
        entityId: id,
        action: status === 'AGREED' ? 'NEGOTIATION_AGREED' : 'NEGOTIATION_STATUS_UPDATED',
        performedBy: userId,
        newStatus: status
      }
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Failed to update negotiation:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to update negotiation' } });
  }
};

export const startNegotiation = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const { rfq_id, quote_id } = req.body;

    const quote = await prisma.brokerQuotation.findUnique({
      where: { id: quote_id }
    });

    if (!quote || quote.rfqId !== rfq_id) {
      res.status(404).json({ success: false, error: { message: 'Quotation not found or does not match RFQ' } });
      return;
    }

    const rfq = await prisma.rFQ.findUnique({ where: { id: rfq_id } });

    if (!rfq) {
      res.status(404).json({ success: false, error: { message: 'RFQ not found' } });
      return;
    }

    const existing = await prisma.negotiation.findFirst({
      where: { rfqId: rfq_id, quoteId: quote_id }
    });

    if (existing) {
      res.status(400).json({ success: false, error: { message: 'Negotiation already exists for this quote' } });
      return;
    }

    const negotiation = await prisma.negotiation.create({
      data: {
        procurementRequestId: rfq.procurementRequestId,
        rfqId: rfq.id,
        quoteId: quote.id,
        initiatedBy: userId,
        status: 'OPEN',
        originalQuote: quote.quotedRate,
        currentQuote: quote.quotedRate
      },
      include: {
        messages: true
      }
    });

    await prisma.procurementRequest.update({
      where: { id: rfq.procurementRequestId },
      data: { status: 'NEGOTIATION' }
    });

    await prisma.brokerQuotation.update({
      where: { id: quote.id },
      data: { status: 'NEGOTIATING' }
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'Negotiation',
        entityId: negotiation.id,
        action: 'NEGOTIATION_STARTED',
        performedBy: userId,
        newStatus: 'OPEN'
      }
    });

    res.status(201).json({ success: true, data: negotiation });
  } catch (error) {
    console.error('Failed to start negotiation:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to start negotiation' } });
  }
};

export const deleteNegotiation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    const userRole = req.user?.role;
    
    if (!userId || !userRole) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const negotiation = await prisma.negotiation.findUnique({
      where: { id },
      include: {
        brokerQuotation: true,
        rfq: true
      }
    });

    if (!negotiation) {
      res.status(404).json({ success: false, error: { message: 'Negotiation not found' } });
      return;
    }

    // Role-based ownership check
    if (userRole === 'SHIPBROKER') {
      const dbUser = await prisma.user.findUnique({ where: { id: userId } });
      const broker = dbUser ? await prisma.broker.findUnique({ where: { email: dbUser.email } }) : null;
      if (!broker || negotiation.brokerQuotation.brokerId !== broker.id) {
        res.status(403).json({ success: false, error: { message: 'Forbidden: You do not own this quotation' } });
        return;
      }
    } else if (userRole === 'CHARTERING_OFFICER' || userRole === 'CHARTERING_MANAGER') {
      // Allow chartering officers to delete their managed RFQ negotiations
      if (negotiation.rfq.createdBy !== userId) {
        res.status(403).json({ success: false, error: { message: 'Forbidden: You do not manage this RFQ' } });
        return;
      }
    } else {
      res.status(403).json({ success: false, error: { message: 'Forbidden role' } });
      return;
    }

    await prisma.$transaction(async (tx) => {
      // Delete Messages
      await tx.negotiationMessage.deleteMany({
        where: { negotiationId: id }
      });

      // Delete Notifications linked to this Negotiation
      await tx.notification.deleteMany({
        where: { entityType: 'Negotiation', entityId: id }
      });

      // Delete AuditLogs for this Negotiation
      await tx.auditLog.deleteMany({
        where: { entityType: 'Negotiation', entityId: id }
      });

      // Reset the quotation status
      await tx.brokerQuotation.update({
        where: { id: negotiation.quoteId },
        data: { status: 'VALIDATED' }
      });

      // Delete the Negotiation itself
      await tx.negotiation.delete({
        where: { id }
      });
    });

    res.json({ success: true, message: 'Negotiation deleted successfully' });
  } catch (error) {
    console.error('Failed to delete negotiation:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to delete negotiation' } });
  }
};

