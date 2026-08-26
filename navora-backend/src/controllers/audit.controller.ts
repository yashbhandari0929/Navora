import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAuditLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const role = req.user?.role;
    
    // Simple RBAC: restrict what logs they can see based on role if needed,
    // For now, return logs ordered by timestamp.
    // TENDER_COMMITTEE and PROCUREMENT_HEAD see everything.
    // Others might only need specific ones, but let's just return all for history views.
    
    const logs = await prisma.auditLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: 200 // limit to recent 200 for performance
    });

    res.json({ success: true, data: logs });
  } catch (error) {
    console.error('Failed to get audit logs:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch audit logs' } });
  }
};

export const getAuditLogsByEntity = async (req: Request, res: Response): Promise<void> => {
  try {
    const entityType = req.params.entityType as string;
    const entityId = req.params.entityId as string;

    const logs = await prisma.auditLog.findMany({
      where: { entityType, entityId },
      orderBy: { timestamp: 'asc' }
    });

    res.json({ success: true, data: logs });
  } catch (error) {
    console.error('Failed to get entity audit logs:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch entity audit logs' } });
  }
};
