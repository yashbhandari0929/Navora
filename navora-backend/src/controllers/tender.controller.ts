import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getTenders = async (req: Request, res: Response): Promise<void> => {
  try {
    const tenders = await prisma.tender.findMany({
      orderBy: { submittedForApprovalAt: 'desc' },
      include: {
        procurementRequest: true,
        rfq: true,
        brokerQuotation: {
          include: {
            negotiations: true
          }
        },
        broker: true,
        vessel: true,
        voyages: true
      }
    });
    res.json({ success: true, data: tenders });
  } catch (error) {
    console.error('Failed to get tenders:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch tenders' } });
  }
};

export const createTender = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const {
      procurement_request_id,
      rfq_id,
      selected_quote_id,
      selected_broker_id,
      selected_vessel_id,
      initial_rate,
      final_negotiated_rate,
      ml_benchmark_rate,
      savings_per_mt,
      total_savings,
      justification
    } = req.body;

    const count = await prisma.tender.count();
    const tenderId = `TND-${new Date().getFullYear()}-${(count + 1).toString().padStart(3, '0')}`;

    const newTender = await prisma.tender.create({
      data: {
        tenderId,
        procurementRequestId: procurement_request_id,
        rfqId: rfq_id,
        selectedQuoteId: selected_quote_id,
        selectedBrokerId: selected_broker_id,
        selectedVesselId: selected_vessel_id,
        initialRate: initial_rate,
        finalNegotiatedRate: final_negotiated_rate,
        mlBenchmarkRate: ml_benchmark_rate,
        savingsPerMt: savings_per_mt,
        totalSavings: total_savings,
        justification,
        status: 'PENDING_APPROVAL',
        createdBy: userId
      }
    });

    await prisma.procurementRequest.update({
      where: { id: procurement_request_id },
      data: { status: 'TENDER_PENDING_APPROVAL' }
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'Tender',
        entityId: newTender.id,
        action: 'TENDER_CREATED',
        performedBy: userId,
        newStatus: 'PENDING_APPROVAL'
      }
    });

    res.status(201).json({ success: true, data: newTender });
  } catch (error) {
    console.error('Failed to create tender:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to create tender' } });
  }
};

export const updateTenderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const { status, rejection_reason } = req.body;
    
    const updateData: any = { status };
    if (status === 'APPROVED') {
      updateData.approvedAt = new Date();
      updateData.approvedBy = userId;
    }
    if (status === 'REJECTED' && rejection_reason) {
      updateData.rejectionReason = rejection_reason;
    }

    const tender = await prisma.tender.update({
      where: { id },
      data: updateData
    });

    // Update PR status
    await prisma.procurementRequest.update({
      where: { id: tender.procurementRequestId },
      data: { status: status === 'APPROVED' ? 'PORT_PENDING' : 'REJECTED' }
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'Tender',
        entityId: id,
        action: status === 'APPROVED' ? 'TENDER_APPROVED' : 'TENDER_REJECTED',
        performedBy: userId,
        newStatus: status,
        metadata: rejection_reason ? JSON.stringify({ reason: rejection_reason }) : null
      }
    });

    res.json({ success: true, data: tender });
  } catch (error) {
    console.error('Failed to update tender:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to update tender' } });
  }
};
