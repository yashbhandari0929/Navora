import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');
  
  // Clean up existing data (in correct order for FK constraints)
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.voyage.deleteMany();
  await prisma.tender.deleteMany();
  await prisma.negotiationMessage.deleteMany();
  await prisma.negotiation.deleteMany();
  await prisma.brokerQuotation.deleteMany();
  await prisma.vessel.deleteMany();
  await prisma.broker.deleteMany();
  await prisma.rFQ.deleteMany();
  await prisma.procurementRequest.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Seed Users
  const users = [
    {
      name: 'Procurement Head',
      email: 'demo@navora.com',
      passwordHash,
      role: 'PROCUREMENT_HEAD',
      organization: 'Ministry of Steel',
    },
    {
      name: 'Chartering Officer',
      email: 'chartering@navora.com',
      passwordHash,
      role: 'CHARTERING_OFFICER',
      organization: 'NAVORA Logistics',
    },
    {
      name: 'Tender Committee',
      email: 'committee@navora.com',
      passwordHash,
      role: 'TENDER_COMMITTEE',
      organization: 'Ministry of Steel',
    },
    {
      name: 'Port Operations',
      email: 'port@navora.com',
      passwordHash,
      role: 'PORT_OPERATIONS',
      organization: 'Paradip Port Authority',
    },
    // Broker User Logins
    {
      name: 'Oceanic Shipping',
      email: 'oceanic@navora.com',
      passwordHash,
      role: 'SHIPBROKER',
      organization: 'Oceanic Shipping',
    },
    {
      name: 'Global Marine',
      email: 'global@navora.com',
      passwordHash,
      role: 'SHIPBROKER',
      organization: 'Global Marine',
    },
    {
      name: 'BlueWave Brokers',
      email: 'bluewave@navora.com',
      passwordHash,
      role: 'SHIPBROKER',
      organization: 'BlueWave Brokers',
    }
  ];

  for (const user of users) {
    await prisma.user.create({ data: user });
  }

  const procurementUser = await prisma.user.findUnique({ where: { email: 'demo@navora.com' } });
  
  if (!procurementUser) throw new Error("Could not find created user");

  // 2. Seed Brokers
  const brokersToSeed = [
    { companyName: 'Oceanic Shipping', contactName: 'John Oceanic', email: 'oceanic@navora.com', phone: '+1234567890' },
    { companyName: 'Global Marine', contactName: 'Jane Global', email: 'global@navora.com', phone: '+1987654321' },
    { companyName: 'BlueWave Brokers', contactName: 'Bob BlueWave', email: 'bluewave@navora.com', phone: '+1122334455' }
  ];

  const createdBrokers = [];
  for (const broker of brokersToSeed) {
    createdBrokers.push(await prisma.broker.create({ data: broker }));
  }

  // 3. Seed Vessels
  const vesselsToSeed = [
    { vesselName: 'MV Eastern Star', imoNumber: 'IMO9123456', vesselType: 'Bulk Carrier', dwt: 55000, loa: 190.5, beam: 32.2, draft: 11.5, vesselAge: 8, serviceSpeed: 14.5, brokerId: createdBrokers.find(b => b.companyName === 'Oceanic Shipping')!.id },
    { vesselName: 'MV Pacific Dawn', imoNumber: 'IMO9988776', vesselType: 'Bulk Carrier', dwt: 60000, loa: 199.9, beam: 32.2, draft: 12.0, vesselAge: 5, serviceSpeed: 15.0, brokerId: createdBrokers.find(b => b.companyName === 'Global Marine')!.id },
    { vesselName: 'MV Ocean Crest', imoNumber: 'IMO9334455', vesselType: 'Bulk Carrier', dwt: 63000, loa: 199.9, beam: 32.2, draft: 12.5, vesselAge: 12, serviceSpeed: 14.0, brokerId: createdBrokers.find(b => b.companyName === 'BlueWave Brokers')!.id }
  ];

  for (const vessel of vesselsToSeed) {
    await prisma.vessel.create({ data: vessel });
  }

  // 4. Seed PR-2026-001 (Must start as SUBMITTED per instructions)
  await prisma.procurementRequest.create({
    data: {
      requestId: 'PR-2026-001',
      createdBy: procurementUser.id,
      commodity: 'Iron Ore Fines',
      cargoQuantity: 50000,
      unit: 'MT',
      originCountry: 'Australia',
      originPort: 'Port Hedland',
      destinationPort: 'Paradip',
      destinationState: 'Odisha',
      requiredDeliveryDate: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000), // +30 days
      procurementType: 'SPOT',
      status: 'SUBMITTED', // Must be SUBMITTED
    }
  });

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
