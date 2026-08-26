import { PrismaClient } from '@prisma/client';

const API = 'http://localhost:5005/api';
const prisma = new PrismaClient();

async function run() {
  console.log('--- STARTING E2E API TEST ---');

  // 1. Get an RFQ
  const rfqs = await prisma.rFQ.findMany({ where: { status: 'PUBLISHED' } });
  if (rfqs.length === 0) {
    console.log('No published RFQs found. Create one first via UI.');
    return;
  }
  const rfq = rfqs[0];
  console.log(`Using RFQ: ${rfq.id}`);

  // 2. Login Broker
  let res = await fetch(`${API}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'bluewave@navora.com', password: 'password123', role: 'SHIPBROKER' })
  });
  let data = await res.json();
  if (!data.data?.token) {
    console.error('Login failed:', data);
    return;
  }
  const brokerToken = data.data.token;
  const brokerHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${brokerToken}` };
  console.log('Broker logged in.');

  // 3. Broker Submits Quotation
  res = await fetch(`${API}/quotations`, {
    method: 'POST',
    headers: brokerHeaders,
    body: JSON.stringify({
      rfq_id: rfq.id,
      vessel_name: 'MV Ocean Giant',
      imo_number: '9876543',
      dwt: 50000,
      loa: 190,
      draft: 12,
      quoted_rate: 28.50,
      currency: 'USD',
      quoted_amount: 28.50 * rfq.cargoQuantity,
      laycan_start: new Date().toISOString(),
      laycan_end: new Date(Date.now() + 5 * 86400000).toISOString(),
      validity: new Date(Date.now() + 3 * 86400000).toISOString(),
      notes: 'Test Quote',
      detention_value: 15000,
      demurrage_rate: 20000,
      dispatch_rate: 10000
    })
  });
  data = await res.json();
  const quoteId = data.data.id;
  console.log(`Broker submitted quotation: ${quoteId}`);

  // 4. Login Chartering
  res = await fetch(`${API}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'chartering@navora.com', password: 'password123', role: 'CHARTERING_OFFICER' })
  });
  data = await res.json();
  const charteringToken = data.data.token;
  const charteringHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${charteringToken}` };
  console.log('Chartering logged in.');

  // 5. Chartering Starts Negotiation
  res = await fetch(`${API}/negotiations`, {
    method: 'POST',
    headers: charteringHeaders,
    body: JSON.stringify({ rfq_id: rfq.id, quote_id: quoteId })
  });
  data = await res.json();
  const negotiationId = data.data.id;
  console.log(`Chartering started negotiation: ${negotiationId}`);

  // 6. Chartering Sends Message
  await fetch(`${API}/negotiations/${negotiationId}/messages`, {
    method: 'POST',
    headers: charteringHeaders,
    body: JSON.stringify({ message: 'Can you do 27.50?', quoted_rate: 27.50 })
  });
  console.log('Chartering sent counter-offer.');

  // 7. Broker Sends Message
  await fetch(`${API}/negotiations/${negotiationId}/messages`, {
    method: 'POST',
    headers: brokerHeaders,
    body: JSON.stringify({ message: 'Best I can do is 27.80.', quoted_rate: 27.80 })
  });
  console.log('Broker sent reply.');

  // 8. Chartering Finalizes (AGREED)
  await fetch(`${API}/negotiations/${negotiationId}/status`, {
    method: 'PATCH',
    headers: charteringHeaders,
    body: JSON.stringify({ status: 'AGREED', final_quote: 27.80 })
  });
  console.log('Chartering finalized negotiation as AGREED.');

  // 9. Verify DB
  console.log('\n--- VERIFYING DB ---');
  
  const quotes = await prisma.brokerQuotation.findMany({ where: { id: quoteId } });
  console.log(`BrokerQuotation Status: ${quotes[0].status}`);

  const negs = await prisma.negotiation.findMany({ where: { id: negotiationId } });
  console.log(`Negotiation Status: ${negs[0].status}, Final Quote: ${negs[0].finalQuote}`);

  const msgs = await prisma.negotiationMessage.findMany({ where: { negotiationId } });
  console.log(`Negotiation Messages Count: ${msgs.length}`);
  
  const audits = await prisma.auditLog.findMany({ where: { entityId: negotiationId } });
  console.log(`Audit Logs for Negotiation: ${audits.length}`);

  console.log('--- TEST COMPLETE ---');
}

run().catch(console.error).finally(() => prisma.$disconnect());
