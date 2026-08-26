import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getRFQs = async (req: Request, res: Response): Promise<void> => {
  try {
    const rfqs = await prisma.rFQ.findMany({
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: rfqs
    });
  } catch (error) {
    console.error('Failed to get RFQs:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch RFQs' } });
  }
};

export const getActiveRFQs = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.query;
    const queryOptions: any = {
      where: { status: (status as string) || 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      include: { procurementRequest: true }
    };

    const rfqs = await prisma.rFQ.findMany(queryOptions);

    res.json({
      success: true,
      data: rfqs
    });
  } catch (error) {
    console.error('Failed to get active RFQs:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch active RFQs' } });
  }
};

export const getRFQById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const rfq = await prisma.rFQ.findUnique({
      where: { id },
      include: {
        procurementRequest: true,
        brokerQuotations: {
          include: { broker: true, vessel: true }
        }
      }
    });

    if (!rfq) {
      res.status(404).json({ success: false, error: { message: 'RFQ not found' } });
      return;
    }

    res.json({ success: true, data: rfq });
  } catch (error) {
    console.error('Failed to get RFQ:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch RFQ' } });
  }
};

export const createRFQ = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'User not authenticated' } });
      return;
    }

    const { procurement_request_id, cargo_quantity, commodity, vessel_class, origin_port, destination_port, submission_deadline, target_rate, special_conditions } = req.body;

    // Generate RFQ ID
    const count = await prisma.rFQ.count();
    const rfqIdStr = `RFQ-2026-${(count + 1).toString().padStart(3, '0')}`;

    const newRFQ = await prisma.rFQ.create({
      data: {
        rfqId: rfqIdStr,
        procurementRequestId: procurement_request_id,
        createdBy: userId,
        cargoQuantity: cargo_quantity,
        commodity,
        vesselClass: vessel_class,
        originPort: origin_port,
        destinationPort: destination_port,
        submissionDeadline: new Date(submission_deadline),
        targetRate: target_rate,
        specialConditions: special_conditions,
        status: 'DRAFT'
      }
    });

    // Update PR status
    await prisma.procurementRequest.update({
      where: { id: procurement_request_id },
      data: { status: 'RFQ_CREATED' }
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        entityType: 'RFQ',
        entityId: newRFQ.id,
        action: 'RFQ_CREATED',
        performedBy: userId,
        newStatus: 'DRAFT'
      }
    });

    res.status(201).json({ success: true, data: newRFQ });
  } catch (error) {
    console.error('Failed to create RFQ:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to create RFQ' } });
  }
};

export const updateRFQ = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const { status } = req.body;
    const updateData: any = {};
    if (status) updateData.status = status;
    if (status === 'PUBLISHED') updateData.publishedAt = new Date();

    const updatedRFQ = await prisma.rFQ.update({
      where: { id },
      data: updateData
    });

    // If publishing, update PR status
    if (status === 'PUBLISHED') {
      await prisma.procurementRequest.update({
        where: { id: updatedRFQ.procurementRequestId },
        data: { status: 'RFQ_PUBLISHED' }
      });
      
      await prisma.auditLog.create({
        data: {
          entityType: 'RFQ',
          entityId: id,
          action: 'RFQ_PUBLISHED',
          performedBy: userId,
          oldStatus: 'DRAFT',
          newStatus: 'PUBLISHED'
        }
      });
    }

    res.json({ success: true, data: updatedRFQ });
  } catch (error) {
    console.error('Failed to update RFQ:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to update RFQ' } });
  }
};
