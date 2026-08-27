import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getQuotations = async (req: Request, res: Response): Promise<void> => {
  try {
    const quotations = await prisma.brokerQuotation.findMany({
      orderBy: { submittedAt: 'desc' },
      include: {
        broker: true,
        vessel: true
      }
    });

    res.json({ success: true, data: quotations });
  } catch (error) {
    console.error('Failed to get quotations:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch quotations' } });
  }
};

export const createQuotation = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'User not authenticated' } });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      res.status(401).json({ success: false, error: { message: 'User not found' } });
      return;
    }

    const broker = await prisma.broker.findUnique({ where: { email: user.email } });
    if (!broker) {
      res.status(404).json({ success: false, error: { message: 'Broker profile not found for this user' } });
      return;
    }

    const { 
      rfq_id, 
      vessel_name, imo_number, dwt, loa, draft,
      quoted_rate, laycan_start, laycan_end, validity, notes,
      demurrage_rate, detention_value, dispatch_rate
    } = req.body;

    const result = await prisma.$transaction(async (tx) => {
      const vessel = await tx.vessel.upsert({
        where: { imoNumber: imo_number },
        update: {},
        create: {
          imoNumber: imo_number,
          vesselName: vessel_name,
          vesselType: 'Bulk Carrier',
          dwt: Number(dwt) || 0,
          loa: Number(loa) || 0,
          beam: 30.0,
          draft: Number(draft) || 0,
          vesselAge: 5,
          serviceSpeed: 14.0,
          brokerId: broker.id
        }
      });

      const newQuote = await tx.brokerQuotation.create({
        data: {
          rfqId: rfq_id,
          brokerId: broker.id,
          vesselId: vessel.id,
          quotedRate: quoted_rate,
          laycanStart: new Date(laycan_start),
          laycanEnd: new Date(laycan_end),
          validity: new Date(validity),
          notes: JSON.stringify({
            notes: notes || '',
            demurrage_rate: demurrage_rate || null,
            detention_value: detention_value || null,
            dispatch_rate: dispatch_rate || null
          }),
          status: 'SUBMITTED'
        }
      });

      const rfq = await tx.rFQ.findUnique({ where: { id: rfq_id } });
      if (rfq) {
        await tx.procurementRequest.update({
          where: { id: rfq.procurementRequestId },
          data: { status: 'QUOTES_RECEIVED' }
        });
      }

      await tx.auditLog.create({
        data: {
          entityType: 'BrokerQuotation',
          entityId: newQuote.id,
          action: 'QUOTE_SUBMITTED',
          performedBy: userId,
          newStatus: 'SUBMITTED'
        }
      });

      let negotiation = await tx.negotiation.findFirst({
        where: { quoteId: newQuote.id }
      });

      if (!negotiation && rfq) {
        negotiation = await tx.negotiation.create({
          data: {
            procurementRequestId: rfq.procurementRequestId,
            rfqId: rfq.id,
            quoteId: newQuote.id,
            initiatedBy: userId,
            status: 'OPEN',
            originalQuote: quoted_rate,
            currentQuote: quoted_rate
          }
        });

        await tx.auditLog.create({
          data: {
            entityType: 'Negotiation',
            entityId: negotiation.id,
            action: 'NEGOTIATION_STARTED',
            performedBy: userId,
            newStatus: 'OPEN'
          }
        });

        await tx.notification.create({
          data: {
            userId: rfq.createdBy,
            role: 'CHARTERING_OFFICER',
            type: 'INFO',
            title: 'New Quotation Received',
            message: `${broker.companyName || 'A broker'} submitted a quotation for ${rfq.rfqId}.`,
            entityType: 'RFQ',
            entityId: rfq.id,
            isRead: false
          }
        });
      }

      return { quotation: newQuote, negotiation };
    });

    res.status(201).json({ success: true, quotation: result.quotation, negotiation: result.negotiation });
  } catch (error) {
    console.error('Failed to create quotation:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to create quotation' } });
  }
};

export const updateQuotation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const { status, compatibility_status } = req.body;
    const updateData: any = {};
    if (status) updateData.status = status;
    if (compatibility_status) updateData.compatibilityStatus = compatibility_status;

    const updatedQuote = await prisma.brokerQuotation.update({
      where: { id },
      data: updateData
    });

    res.json({ success: true, data: updatedQuote });
  } catch (error) {
    console.error('Failed to update quotation:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to update quotation' } });
  }
};

export const selectWinningQuotation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const quote = await prisma.brokerQuotation.findUnique({ where: { id } });
    if (!quote) {
      res.status(404).json({ success: false, error: { message: 'Quote not found' } });
      return;
    }

    // Reject other quotes for same RFQ
    await prisma.brokerQuotation.updateMany({
      where: { rfqId: quote.rfqId, id: { not: id } },
      data: { status: 'NOT_SELECTED' }
    });

    // Mark selected as SHORTLISTED / NEGOTIATING
    const updatedQuote = await prisma.brokerQuotation.update({
      where: { id },
      data: { status: 'NEGOTIATING' }
    });

    const rfq = await prisma.rFQ.findUnique({ where: { id: quote.rfqId } });
    
    // Find or Create negotiation
    let negotiation = await prisma.negotiation.findFirst({
      where: { quoteId: quote.id }
    });

    if (!negotiation) {
      negotiation = await prisma.negotiation.create({
        data: {
          procurementRequestId: rfq!.procurementRequestId,
          rfqId: rfq!.id,
          quoteId: quote.id,
          initiatedBy: userId,
          status: 'OPEN',
          originalQuote: quote.quotedRate,
          currentQuote: quote.quotedRate
        }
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
    }

    await prisma.procurementRequest.update({
      where: { id: rfq!.procurementRequestId },
      data: { status: 'NEGOTIATION' }
    });

    res.json({ success: true, data: updatedQuote });
  } catch (error) {
    console.error('Failed to select winning quotation:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to select winning quotation' } });
  }
};
