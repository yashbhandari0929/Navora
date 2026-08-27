import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getVoyages = async (req: Request, res: Response): Promise<void> => {
  try {
    const voyages = await prisma.voyage.findMany({
      include: {
        tender: {
          include: {
            rfq: true,
            broker: true,
            brokerQuotation: true
          }
        },
        procurementRequest: true,
        vessel: true
      }
    });
    res.json({ success: true, data: voyages });
  } catch (error) {
    console.error('Failed to get voyages:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch voyages' } });
  }
};

export const createVoyage = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const { tender_id } = req.body;

    const tender = await prisma.tender.findUnique({
      where: { id: tender_id },
      include: {
        vessel: true,
        rfq: true
      }
    });

    if (!tender) {
      res.status(404).json({ success: false, error: { message: 'Tender not found' } });
      return;
    }

    const voyage = await prisma.voyage.create({
      data: {
        tenderId: tender.id,
        procurementRequestId: tender.procurementRequestId,
        vesselId: tender.selectedVesselId,
        vesselName: tender.vessel.vesselName,
        originPort: tender.rfq.originPort,
        destinationPort: tender.rfq.destinationPort,
        cargoQuantity: tender.rfq.cargoQuantity,
        voyageStatus: 'PENDING_PORT_REVIEW'
      }
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'Voyage',
        entityId: voyage.id,
        action: 'VOYAGE_CREATED',
        performedBy: userId,
        newStatus: 'PENDING_PORT_REVIEW'
      }
    });

    res.status(201).json({ success: true, data: voyage });
  } catch (error) {
    console.error('Failed to create voyage:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to create voyage' } });
  }
};

export const updateVoyageStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      return;
    }

    const { status } = req.body;
    
    const updateData: any = { voyageStatus: status };
    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
      updateData.cargoDeliveryStatus = 'DELIVERED';
    }

    const voyage = await prisma.voyage.update({
      where: { id },
      data: updateData
    });

    // Update PR status for certain voyage stages
    if (['IN_TRANSIT', 'ARRIVED', 'LOADING', 'UNLOADING', 'COMPLETED'].includes(status)) {
      await prisma.procurementRequest.update({
        where: { id: voyage.procurementRequestId },
        data: { status: status === 'COMPLETED' ? 'COMPLETED' : status }
      });
    }

    await prisma.auditLog.create({
      data: {
        entityType: 'Voyage',
        entityId: id,
        action: `VOYAGE_${status}`,
        performedBy: userId,
        newStatus: status
      }
    });

    if (status === 'COMPLETED') {
      await prisma.auditLog.create({
        data: {
          entityType: 'ProcurementRequest',
          entityId: voyage.procurementRequestId,
          action: 'PROCUREMENT_REQUEST_COMPLETED',
          performedBy: userId,
          newStatus: 'COMPLETED'
        }
      });
    }

    res.json({ success: true, data: voyage });
  } catch (error) {
    console.error('Failed to update voyage:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to update voyage' } });
  }
};
