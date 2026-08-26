# NAVORA

**AI-powered Freight Forecasting & Vessel Charter Optimization**

Welcome to the frontend repository for NAVORA, the official Smart India Hackathon 2026 project. NAVORA is an intelligent logistics and enterprise procurement web application designed to optimize maritime bulk cargo operations. 

> **Note**: This repository contains the **Frontend** application only. The API services are frontend-ready, and integration with the backend (FastAPI, PostgreSQL, XGBoost) is pending.

---

## Features

- **5 Role-Based Dashboards**: Tailored interfaces for Procurement Head, Chartering Officer, Shipbroker, Tender Committee, and Port Operations.
- **JWT-ready Authentication**: Built-in state management using Zustand for secure, role-based access control.
- **Freight Forecast UI**: Interactive, AI-driven rate prediction charts visualizing XGBoost models.
- **RFQ Management**: End-to-end creation, tracking, and evaluation of Requests for Quotation.
- **Broker Negotiation Workspace**: Live, multi-party commercial chat and counter-offer workflow.
- **Tender Approval**: Automated ML-driven compliance and compatibility checks before tender generation.
- **Port Operations**: Real-time berth planning, queue management, and weather risk assessment.
- **Dark/Light Theme**: Built-in theme toggler using Tailwind CSS dark mode.
- **Responsive Enterprise UI**: Developed using shadcn/ui and a custom SAP Fiori + Fluent UI aesthetic.

---

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui, Lucide Icons
- **State Management**: Zustand
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Form Handling**: React Hook Form
- **Validation**: Zod
- **Charting**: Recharts

---

## Installation

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

## Production Build

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview
```

---

## Folder Structure

```
src/
├── assets/          # Static files (images, icons)
├── components/      # Reusable UI components
│   ├── charts/      # Recharts-based charting components
│   ├── common/      # Global shared components (Cards, Tables, Stepper)
│   ├── forms/       # Form wrappers (Zod integrated)
│   ├── layout/      # Application shell, Sidebar, RoleGuard
│   ├── navigation/  # Navigation-specific components
│   └── ui/          # Raw shadcn/ui components
├── hooks/           # Custom React hooks
├── pages/           # Route-level components grouped by role
│   ├── auth/        # Login and security interfaces
│   ├── broker/      # Shipbroker module
│   ├── chartering/  # Chartering Officer module
│   ├── port/        # Port Operations module
│   ├── procurement/ # Procurement Head module
│   └── tender/      # Tender Committee module
├── routes/          # Centralized React Router configuration
├── services/        # Axios API clients and endpoint definitions
├── store/           # Zustand global state (Auth, Negotiations)
├── types/           # TypeScript interfaces and enums
└── utils/           # Utility functions (formatting, dates, math)
```

---

## User Roles

NAVORA uses a strict RBAC (Role-Based Access Control) architecture supporting 5 primary roles:

1. **Procurement Head**: Submits bulk cargo requirements and tracks enterprise inventory.
2. **Chartering & Shipping Officer**: Issues RFQs, analyzes ML freight forecasts, and negotiates with shipbrokers.
3. **Shipbroker**: Views active RFQs, submits vessel quotations, and manages counter-offers.
4. **Tender Committee**: Reviews finalized negotiations and formally approves tenders.
5. **Port Operations Specialist**: Manages berth planning, live weather risks, and voyage clearance.

---

## Future Backend Integration

The frontend architecture is explicitly designed to connect to the upcoming backend stack seamlessly:
- **FastAPI**: High-performance Python backend.
- **PostgreSQL**: Relational database for cargo, vessel, and contract management.
- **JWT**: Stateless token-based authentication.
- **XGBoost ML Model**: Integrated machine learning microservice for freight rate forecasting.

---
*NAVORA - Smart India Hackathon 2026*
