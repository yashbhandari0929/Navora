import { useState } from 'react';
import { Anchor, FileText, TrendingDown, Clock, X } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { KPICard } from '@/components/common/KPICard';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';

import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';

export const CharteringDashboard = () => {
  const { rfqs, negotiations, procurementRequests, brokerQuotations, tenders, receiveProcurementRequest, startNegotiation } = useAppStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  
  const [selectedRfqId, setSelectedRfqId] = useState<string | null>(null);
  
  // Pending Requests that need an RFQ
  const pendingRequests = procurementRequests.filter(pr => pr.status === 'SUBMITTED' || pr.status === 'RECEIVED_BY_CHARTERING');
  
  // Active RFQs
  const activeRFQs = rfqs.map(rfq => {
    const pr = procurementRequests.find(p => p.id === rfq.procurement_request_id);
    const quotes = brokerQuotations.filter(q => q.rfq_id === rfq.id);
    const validQuotes = quotes.filter(q => q.status !== 'REJECTED');
    const lowestQuote = validQuotes.length > 0 ? Math.min(...validQuotes.map(q => q.quoted_rate)) : null;
    
    return {
      id: rfq.id,
      rfq_id: rfq.rfq_id,
      commodity: rfq.commodity,
      route: `${rfq.origin_port} - ${rfq.destination_port}`,
      laycan: pr ? pr.required_delivery_date : '',
      quotes: quotes.length,
      lowestQuote: lowestQuote ? `$${lowestQuote.toFixed(2)}` : '-',
      status: rfq.status
    };
  });

  // Open Negotiations
  const openNegotiations = negotiations.filter(n => n.status !== 'CLOSED').map(n => {
    const quote = brokerQuotations.find(q => q.id === n.quote_id);
    return {
      id: n.id,
      broker: quote?.broker_name || quote?.broker_id || 'Unknown',
      vessel: quote?.vessel_name || quote?.vessel_id || 'Unknown',
      ourRate: `$${n.current_quote.toFixed(2)}`,
      theirRate: quote ? `$${quote.quoted_rate.toFixed(2)}` : '-',
      status: n.status
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Chartering Dashboard" 
        description="Manage active RFQs, broker negotiations, and freight market forecasts."
        breadcrumbs={[{ label: 'Chartering' }, { label: 'Dashboard' }]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Pending Requests" value={pendingRequests.length.toString()} icon={FileText} />
        <KPICard title="Active RFQs" value={rfqs.filter(r => r.status === 'PUBLISHED').length.toString()} icon={FileText} />
        <KPICard title="Open Negotiations" value={negotiations.filter(n => n.status !== 'CLOSED').length.toString()} icon={Clock} />
        <KPICard title="Pending Tenders" value={tenders.filter(t => t.status === 'PENDING_APPROVAL').length.toString()} icon={TrendingDown} />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <DataTable 
          title="Incoming Procurement Requests" 
          data={pendingRequests}
          columns={[
            { header: 'PR ID', accessorKey: 'request_id', cell: (item: any) => <span className="font-medium text-blue-600 dark:text-blue-400">{item.request_id}</span> },
            { header: 'Commodity', accessorKey: 'commodity' },
            { header: 'Qty (MT)', accessorKey: 'cargo_quantity', cell: (item: any) => item.cargo_quantity.toLocaleString() },
            { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
            { header: 'Action', accessorKey: 'id', cell: (item: any) => (
               <button 
                  onClick={() => navigate('/chartering/rfq')}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
               >
                  Create RFQ
               </button>
            )}
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DataTable 
          title="Active RFQs" 
          data={activeRFQs}
          columns={[
            { header: 'RFQ ID', accessorKey: 'rfq_id', cell: (item: any) => <span className="font-medium text-blue-600 dark:text-blue-400">{item.rfq_id}</span> },
            { header: 'Route', accessorKey: 'route' },
            { header: 'Quotes', accessorKey: 'quotes' },
            { header: 'Lowest Quote', accessorKey: 'lowestQuote', cell: (item: any) => <span className="font-semibold text-emerald-600 dark:text-emerald-400">{item.lowestQuote}</span> },
            { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
            { header: 'Action', accessorKey: 'id', cell: (item: any) => (
               <button 
                  onClick={() => setSelectedRfqId(item.id)}
                  className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-medium"
               >
                  View Quotes
               </button>
            )}
          ]}
        />
        
        <DataTable 
          title="Active Negotiations" 
          data={openNegotiations}
          columns={[
            { header: 'Broker', accessorKey: 'broker' },
            { header: 'Vessel', accessorKey: 'vessel' },
            { header: 'Current Rate', accessorKey: 'ourRate', cell: (item: any) => <span className="font-semibold">{item.ourRate}</span> },
            { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
            { header: 'Action', accessorKey: 'id', cell: (item: any) => (
               <button 
                  onClick={() => navigate('/chartering/negotiation')}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
               >
                  View
               </button>
            )}
          ]}
        />
      </div>

      {selectedRfqId && (
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 relative">
          <button 
            onClick={() => setSelectedRfqId(null)}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
          <DataTable 
            title={`Quotations for RFQ: ${rfqs.find(r => r.id === selectedRfqId)?.rfq_id}`}
            data={brokerQuotations.filter(q => q.rfq_id === selectedRfqId)}
            columns={[
              { header: 'Quote ID', accessorKey: 'id', cell: (item: any) => <span className="font-medium text-slate-600">...{item.id.slice(-6)}</span> },
              { header: 'Broker', accessorKey: 'broker_name' },
              { header: 'Vessel', accessorKey: 'vessel_name' },
              { header: 'IMO', accessorKey: 'imo_number' },
              { header: 'DWT', accessorKey: 'dwt', cell: (item: any) => item.dwt ? item.dwt.toLocaleString() : '-' },
              { header: 'Rate (USD/MT)', accessorKey: 'quoted_rate', cell: (item: any) => <span className="font-semibold text-emerald-600">${item.quoted_rate.toFixed(2)}</span> },
              { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
              { header: 'Action', accessorKey: 'id', cell: (item: any) => {
                const hasNegotiation = negotiations.some(n => n.quote_id === item.id);
                return (
                  <button 
                    disabled={hasNegotiation}
                    onClick={async () => {
                      if (user) {
                        await startNegotiation(selectedRfqId, item.id, user);
                        navigate('/chartering/negotiation');
                      }
                    }}
                    className={`px-3 py-1 text-sm font-medium rounded text-white ${hasNegotiation ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                  >
                    {hasNegotiation ? 'Negotiating' : 'Start Negotiation'}
                  </button>
                )
              }}
            ]}
          />
        </div>
      )}
    </div>
  );
};
