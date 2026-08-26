import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- DATABASE VERIFICATION ---');

  const quotations = await prisma.brokerQuotation.findMany();
  console.log(`\nBrokerQuotations (${quotations.length}):`);
  quotations.forEach(q => console.log(`- ID: ${q.id}, RFQ: ${q.rfqId}, Rate: ${q.quotedRate}, Status: ${q.status}`));

  const negotiations = await prisma.negotiation.findMany();
  console.log(`\nNegotiations (${negotiations.length}):`);
  negotiations.forEach(n => console.log(`- ID: ${n.id}, Quote: ${n.quoteId}, Status: ${n.status}, Final: ${n.finalQuote}`));

  const messages = await prisma.negotiationMessage.findMany({
    orderBy: { timestamp: 'asc' }
  });
  console.log(`\nNegotiationMessages (${messages.length}):`);
  messages.forEach(m => console.log(`- ID: ${m.id}, Neg: ${m.negotiationId}, Sender: ${m.senderRole}, Rate: ${m.quotedRate}, Msg: ${m.message}`));

  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  console.log(`\nRecent Notifications (${notifications.length}):`);
  notifications.forEach(n => console.log(`- ID: ${n.id}, Type: ${n.type}, Title: ${n.title}`));

  const audits = await prisma.auditLog.findMany({
    orderBy: { timestamp: 'desc' },
    take: 5
  });
  console.log(`\nRecent AuditLogs (${audits.length}):`);
  audits.forEach(a => console.log(`- ID: ${a.id}, Action: ${a.action}, Entity: ${a.entityType}`));

}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
