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

// ==========================================
// PHASE 19 - HEALTH CHECK
// ==========================================
app.get('/api/health/db', async (req: Request, res: Response) => {
  try {
    const dbInfo: any[] = await prisma.$queryRaw`
      SELECT 
        current_database() AS database, 
        current_user AS user, 
        inet_server_addr() AS host, 
        inet_server_port() AS port, 
        current_schema() AS schema;
    `;
    
    if (dbInfo && dbInfo.length > 0) {
      res.json({
        connected: true,
        database: dbInfo[0].database,
        host: dbInfo[0].host,
        port: dbInfo[0].port,
        schema: dbInfo[0].schema
      });
    } else {
      res.status(500).json({ connected: false, error: 'Could not retrieve DB info' });
    }
  } catch (error) {
    console.error('Database connection failed:', error);
    res.status(500).json({
      connected: false,
      error: 'Database connection failed'
    });
  }
});

app.listen(port, () => {
  console.log(`NAVORA Backend running on port ${port}`);
});
