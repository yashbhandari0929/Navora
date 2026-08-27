import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getProcurementRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    const requests = await prisma.procurementRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { name: true, organization: true }
        },
        tenders: {
          include: {
            vessel: true,
            broker: true,
            brokerQuotation: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    console.error('Failed to get procurement requests:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Failed to fetch procurement requests' }
    });
  }
};

export const getProcurementRequestById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const request = await prisma.procurementRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: { name: true, organization: true }
        }
      }
    });

    if (!request) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Procurement request not found' }
      });
      return;
    }

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    console.error('Failed to get procurement request:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Failed to fetch procurement request' }
    });
  }
};

export const createProcurementRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }});
      return;
    }

    // Generate Request ID like PR-2026-00X
    const count = await prisma.procurementRequest.count();
    const requestId = `PR-2026-${(count + 1).toString().padStart(3, '0')}`;

    const newRequest = await prisma.procurementRequest.create({
      data: {
        commodity: req.body.commodity,
        cargoQuantity: req.body.cargoQuantity,
        unit: req.body.unit || 'MT',
        originCountry: req.body.originCountry,
        originPort: req.body.originPort,
        destinationPort: req.body.destinationPort,
        destinationState: req.body.destinationState,
        requiredDeliveryDate: new Date(req.body.requiredDeliveryDate),
        procurementType: req.body.procurementType || 'SPOT',
        mlRecommendation: req.body.mlRecommendation,
        mlConfidence: req.body.mlConfidence,
        requestReason: req.body.requestReason,
        requestId,
        createdBy: userId,
        status: 'SUBMITTED' // Or DRAFT depending on frontend submission behavior
      }
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: 'ProcurementRequest',
        entityId: newRequest.id,
        action: 'REQUEST_SUBMITTED',
        performedBy: userId,
        newStatus: 'SUBMITTED',
        metadata: JSON.stringify({ requestId })
      }
    });

    res.status(201).json({
      success: true,
      data: newRequest
    });
  } catch (error) {
    console.error('Failed to create procurement request:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Failed to create procurement request' }
    });
  }
};

export const updateProcurementRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    
    if (!userId) {
      res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }});
      return;
    }

    // Convert dates if present
    const dataToUpdate = { ...req.body };
    if (dataToUpdate.requiredDeliveryDate) {
      dataToUpdate.requiredDeliveryDate = new Date(dataToUpdate.requiredDeliveryDate);
    }
    
    // Remove potential snake_case keys that might come from frontend
    delete dataToUpdate.cargo_quantity;
    delete dataToUpdate.origin_country;
    delete dataToUpdate.origin_port;
    delete dataToUpdate.destination_port;
    delete dataToUpdate.destination_state;
    delete dataToUpdate.required_delivery_date;
    delete dataToUpdate.procurement_type;
    delete dataToUpdate.ml_recommendation;
    delete dataToUpdate.ml_confidence;
    delete dataToUpdate.request_reason;

    const updatedRequest = await prisma.procurementRequest.update({
      where: { id },
      data: dataToUpdate
    });

    res.json({
      success: true,
      data: updatedRequest
    });
  } catch (error) {
    console.error('Failed to update procurement request:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Failed to update procurement request' }
    });
  }
};
