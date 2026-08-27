import express, { Request, Response } from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import procurementRoutes from './routes/procurement.routes';
import rfqRoutes from './routes/rfq.routes';
import quotationRoutes from './routes/quotation.routes';
import negotiationRoutes from './routes/negotiation.routes';
import tenderRoutes from './routes/tender.routes';
import voyageRoutes from './routes/voyage.routes';
import notificationRoutes from './routes/notification.routes';
import auditRoutes from './routes/audit.routes';
import brokerRoutes from './routes/broker.routes';
import userRoutes from './routes/user.routes';
import vesselRoutes from './routes/vessel.routes';
import mlRoutes from './routes/ml.routes';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const port = process.env.API_PORT || 5005;

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json());

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/procurement-requests', procurementRoutes);
app.use('/api/rfqs', rfqRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/negotiations', negotiationRoutes);
app.use('/api/tenders', tenderRoutes);
app.use('/api/voyages', voyageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/broker', brokerRoutes);
app.use('/api/users', userRoutes);
app.use('/api/vessels', vesselRoutes);
app.use('/api/ml', mlRoutes);

// ==========================================
// PHASE 19 - HEALTH CHECK
// ==========================================
app.get('/api/health', async (req: Request, res: Response) => {
  try {
    // Test the actual Prisma/PostgreSQL connection
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'ok',
      database: 'connected'
    });
  } catch (error) {
    console.error('Database connection failed:', error);
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

app.listen(port, () => {
  console.log(`NAVORA Backend running on port ${port}`);
});
