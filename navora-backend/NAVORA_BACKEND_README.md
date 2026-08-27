# NAVORA Backend Documentation

## Architecture & Integration

The NAVORA backend is a fully-typed Node.js/Express application implementing standard RESTful architectural principles. It utilizes Prisma ORM connected to a PostgreSQL database (`sih_freight_db`) to enforce strong relational constraints and maintain state independently from the frontend.

### Tech Stack
- **Runtime:** Node.js, TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL (Version 18)
- **ORM:** Prisma
- **Authentication:** JWT, Bcrypt
- **State Pattern:** The frontend relies purely on HTTP API calls to hydrate its state (using Zustand). No mock data or optimistic state trickery is utilized.

## Database Schema & Core Entities

The PostgreSQL database enforces the exact E2E supply chain procurement flow:

1. **ProcurementRequest:** Originates from `demo@navora.com`.
2. **RFQ (Request for Quotation):** Created by `chartering@navora.com` based on Procurement Requests.
3. **BrokerQuotation:** Submitted by `bluewave@navora.com` (Broker). Contains strict constraints (valid dates, associated Vessel references, and freight rates).
4. **Negotiation & NegotiationMessage:** Handles the direct messaging workflow between Chartering and Broker over a specific Quotation. Persists state until `AGREED`.
5. **Tender:** Created upon successful negotiation by the Tender Committee.
6. **Notification & AuditLog:** Deeply integrated into API hooks to maintain traceability and logging across the system.

## Setup & Running the Application

### 1. Database Connection
Ensure PostgreSQL is running locally on port 5432.
Database Credentials (configured in `.env`):
```env
DATABASE_URL="postgresql://postgres:MY2909@localhost:5432/sih_freight_db?schema=public"
JWT_SECRET="navora-super-secret-key-2026"
```

### 2. Starting the Backend
From the `navora-backend` directory, run:
```bash
npm install
npm run dev
```
The server will start on port `5005`.

### 3. Starting the Frontend
From the `navora-frontend` directory, run:
```bash
npm install
npm run dev
```
The app will be accessible at `http://localhost:5174`.

## End-to-End Workflow & Demo Credentials

To experience the full integration loop manually, perform these steps sequentially:

1. **Procurement Officer** (`demo@navora.com` | `password123`)
   - Create and track a Procurement Request.

2. **Chartering Officer** (`chartering@navora.com` | `password123`)
   - Dashboard > Convert Pending Request to RFQ > Publish RFQ.

3. **Shipbroker** (`bluewave@navora.com` | `password123`)
   - Dashboard > Active RFQs > Submit Quotation.

4. **Chartering Officer** (`chartering@navora.com` | `password123`)
   - Dashboard > Active RFQs > View Quotes > Start Negotiation.
   - Send Counter Offer in the Negotiation Workspace.

5. **Shipbroker** (`bluewave@navora.com` | `password123`)
   - Dashboard > Negotiations > Reply to Negotiation Workspace.

6. **Chartering Officer** (`chartering@navora.com` | `password123`)
   - Finalize Quote -> Proceed to Tender Wizard.

*(This exact flow has been verified programmatically using direct API calls against PostgreSQL, bypassing the frontend completely to ensure persistence integrity).*
