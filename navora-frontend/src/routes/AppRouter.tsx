import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '@/pages/auth/LoginPage';
import { GlobalLayout } from '@/components/layout/GlobalLayout';
import { RoleGuard } from '@/components/layout/RoleGuard';

// Procurement Head Pages
import { ProcurementDashboard } from '@/pages/procurement/ProcurementDashboard';
import { Inventory } from '@/pages/procurement/Inventory';
import { CargoRequirements } from '@/pages/procurement/CargoRequirements';
import { ProcurementHistory } from '@/pages/procurement/ProcurementHistory';

// Chartering & Shipping Officer Pages
import { CharteringDashboard } from '@/pages/chartering/CharteringDashboard';
import { RFQManagement } from '@/pages/chartering/RFQManagement';
import { RateForecastConsole } from '@/pages/chartering/RateForecastConsole';
import { TenderManagement } from '@/pages/chartering/TenderManagement';
import { NegotiationWorkspace } from '@/pages/chartering/NegotiationWorkspace';

// Shipbroker Pages
import { BrokerDashboard } from '@/pages/broker/BrokerDashboard';
import { ActiveRFQs } from '@/pages/broker/ActiveRFQs';
import { SubmitQuotation } from '@/pages/broker/SubmitQuotation';
import { MyQuotations } from '@/pages/broker/MyQuotations';
import { BrokerContracts } from '@/pages/broker/BrokerContracts';
import { BrokerNegotiations } from '@/pages/broker/Negotiations';

// Tender Committee Pages
import { TenderDashboard } from '@/pages/tender/TenderDashboard';
import { ApprovalQueue } from '@/pages/tender/ApprovalQueue';
import { TenderComparison } from '@/pages/tender/TenderComparison';

// Port Operations Pages
import { PortDashboard } from '@/pages/port/PortDashboard';
import { BerthPlanning } from '@/pages/port/BerthPlanning';
import { VoyageClearance } from '@/pages/port/VoyageClearance';

// Placeholder Pages
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">{title}</h1>
    <div className="p-8 border border-dashed rounded-lg bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-800 text-center text-slate-500">
      Content for {title} will be rendered here.
    </div>
  </div>
);

export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/auth/login" replace />} />
      <Route path="/auth/login" element={<LoginPage />} />

      {/* Protected Routes Wrapper */}
      <Route element={<GlobalLayout />}>
        
        {/* PROCUREMENT HEAD ROUTES */}
        <Route element={<RoleGuard allowedRoles={['PROCUREMENT_HEAD']} />}>
          <Route path="/procurement/dashboard" element={<ProcurementDashboard />} />
          <Route path="/procurement/inventory" element={<Inventory />} />
          <Route path="/procurement/requirements" element={<CargoRequirements />} />
          <Route path="/procurement/history" element={<ProcurementHistory />} />
        </Route>

        {/* CHARTERING & SHIPPING OFFICER ROUTES */}
        <Route element={<RoleGuard allowedRoles={['CHARTERING_OFFICER']} />}>
          <Route path="/chartering/dashboard" element={<CharteringDashboard />} />
          <Route path="/chartering/rfq" element={<RFQManagement />} />
          <Route path="/chartering/forecast" element={<RateForecastConsole />} />
          <Route path="/chartering/negotiation" element={<NegotiationWorkspace />} />
          <Route path="/chartering/tender" element={<TenderManagement />} />
        </Route>

        {/* SHIPBROKER ROUTES */}
        <Route element={<RoleGuard allowedRoles={['SHIPBROKER']} />}>
          <Route path="/broker/dashboard" element={<BrokerDashboard />} />
          <Route path="/broker/rfq" element={<ActiveRFQs />} />
          <Route path="/broker/quotation" element={<SubmitQuotation />} />
          <Route path="/broker/quotations" element={<MyQuotations />} />
          <Route path="/broker/negotiations/:id?" element={<BrokerNegotiations />} />
          <Route path="/broker/contracts" element={<BrokerContracts />} />
        </Route>

        {/* TENDER COMMITTEE ROUTES */}
        <Route element={<RoleGuard allowedRoles={['TENDER_COMMITTEE']} />}>
          <Route path="/tender/dashboard" element={<TenderDashboard />} />
          <Route path="/tender/queue" element={<ApprovalQueue />} />
          <Route path="/tender/comparison" element={<TenderComparison />} />
        </Route>

        {/* PORT OPERATIONS ROUTES */}
        <Route element={<RoleGuard allowedRoles={['PORT_OPERATIONS']} />}>
          <Route path="/port/dashboard" element={<PortDashboard />} />
          <Route path="/port/berth" element={<BerthPlanning />} />
          <Route path="/port/clearance" element={<VoyageClearance />} />
        </Route>
        
        {/* SETTINGS */}
        <Route element={<RoleGuard allowedRoles={['PROCUREMENT_HEAD', 'CHARTERING_OFFICER', 'SHIPBROKER', 'TENDER_COMMITTEE', 'PORT_OPERATIONS']} />}>
          <Route path="/settings" element={<PlaceholderPage title="Settings" />} />
        </Route>

      </Route>

      <Route path="*" element={<Navigate to="/auth/login" replace />} />
    </Routes>
  );
};
