import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getNegotiations = async (req: Request, res: Response): Promise<void> => {
  try {
    const negotiations = await prisma.negotiation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' }
        }
      }
    });
    res.json({ success: true, data: negotiations });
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
