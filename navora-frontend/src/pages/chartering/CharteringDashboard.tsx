import { useState, useEffect } from 'react';
import apiClient from '@/api/apiClient';
import { Anchor, FileText, TrendingDown, Clock, X } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { KPICard } from '@/components/common/KPICard';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';

import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';

export const CharteringDashboard = () => {
  const { rfqs, negotiations, procurementRequests, brokerQuotations, tenders, receiveProcurementRequest, startNegotiation, validateQuotation, fetchQuotations, fetchNegotiations } = useAppStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  
  const [selectedRfqId, setSelectedRfqId] = useState<string | null>(null);
  const [rfqQuotes, setRfqQuotes] = useState<any[]>([]);

  // Background hydration for live sync
  useEffect(() => {
    const interval = setInterval(() => {
      fetchQuotations();
      fetchNegotiations();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchQuotations, fetchNegotiations]);

  useEffect(() => {
    if (selectedRfqId) {
      apiClient.get(`/rfqs/${selectedRfqId}/quotes`).then(res => {
        if (res.data.success) {
          setRfqQuotes(res.data.data);
        }
      }).catch(err => console.error("Failed to fetch RFQ quotes", err));
    } else {
      setRfqQuotes([]);
    }
  }, [selectedRfqId]);
  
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
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Quotation Comparison Workspace</h2>
            <p className="text-sm text-slate-500">Evaluating offers for RFQ: {rfqs.find(r => r.id === selectedRfqId)?.rfq_id}</p>
          </div>
          <DataTable 
            title=""
            data={
              (() => {
                const validQuotes = rfqQuotes.filter(q => q.status !== 'REJECTED');
                const lowestRate = validQuotes.length > 0 ? Math.min(...validQuotes.map(q => q.quotedRate)) : null;
                const lowestRisk = validQuotes.length > 0 ? Math.max(...validQuotes.map(q => q.compatibilityScore || 0)) : null;
                
                return rfqQuotes.map(q => ({
                  ...q,
                  isLowestRate: q.status !== 'REJECTED' && q.quotedRate === lowestRate,
                  isLowestRisk: q.status !== 'REJECTED' && (q.compatibilityScore || 0) === lowestRisk,
                }));
              })()
            }
            columns={[
              { header: 'Broker Company', accessorKey: 'broker.companyName', cell: (item: any) => (
                <div className="flex flex-col">
                  <span className="font-semibold">{item.broker?.companyName || 'Unknown Broker'}</span>
                  <div className="flex gap-1 mt-1">
                    {item.isLowestRate && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-bold uppercase">Best Price</span>}
                    {item.isLowestRisk && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold uppercase">Lowest Risk</span>}
                  </div>
                </div>
              )},
              { header: 'Vessel Name', accessorKey: 'vessel.vesselName', cell: (item: any) => item.vessel?.vesselName || 'Unknown' },
              { header: 'IMO', accessorKey: 'vessel.imoNumber', cell: (item: any) => <span className="text-xs text-slate-500">{item.vessel?.imoNumber || '-'}</span> },
              { header: 'DWT', accessorKey: 'vessel.dwt', cell: (item: any) => item.vessel?.dwt ? `${item.vessel.dwt.toLocaleString()} MT` : '-' },
              { header: 'Quoted Rate', accessorKey: 'quotedRate', cell: (item: any) => (
                <span className={`font-bold ${item.isLowestRate ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                  ${item.quotedRate.toFixed(2)}
                </span>
              )},
              { header: 'Transit', accessorKey: 'transit', cell: (item: any) => {
                if (item.laycanStart && item.laycanEnd) {
                  const days = Math.ceil((new Date(item.laycanEnd).getTime() - new Date(item.laycanStart).getTime()) / (1000 * 60 * 60 * 24));
                  return `${days} Days`;
                }
                return 'N/A';
              }},
              { header: 'Score', accessorKey: 'compatibilityScore', cell: (item: any) => (
                <div className="flex items-center gap-1.5">
                  <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${item.compatibilityScore || 0}%` }}></div>
                  </div>
                  <span className="text-xs font-medium">{item.compatibilityScore ? `${item.compatibilityScore}%` : 'Pending'}</span>
                </div>
              )},
              { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
              { header: 'Action', accessorKey: 'id', cell: (item: any) => {
                const hasNegotiation = negotiations.some(n => n.quote_id === item.id || (n as any).quoteId === item.id);
                return (
                  <div className="flex gap-2">
                    <button 
                      disabled={item.status === 'REJECTED'}
                      onClick={async () => {
                        if (user) {
                          if (!hasNegotiation) {
                            await startNegotiation(selectedRfqId, item.id, user);
                          }
                          navigate('/chartering/negotiation');
                        }
                      }}
                      className={`px-3 py-1 text-sm font-medium rounded text-white ${item.status === 'REJECTED' ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-500/20'}`}
                    >
                      Open Negotiation
                    </button>
                    {!hasNegotiation && item.status !== 'REJECTED' && (
                      <button 
                        onClick={() => validateQuotation(item.id, 'REJECTED', user!)}
                        className="px-3 py-1 text-sm font-medium rounded border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                )
              }}
            ]}
          />
        </div>
      )}
    </div>
  );
};
