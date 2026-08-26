import { PageHeader } from '@/components/common/PageHeader';
import { KPICard } from '@/components/common/KPICard';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FileText, MessageSquare, FileCheck, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';

export const BrokerDashboard = () => {
  const { rfqs, brokerQuotations, notifications, negotiations } = useAppStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const publishedRFQs = rfqs.filter(r => r.status === 'PUBLISHED');
  const myQuotes = brokerQuotations.filter(q => q.broker_id === user?.id);
  const myNegotiations = negotiations.filter(n => {
    const quote = myQuotes.find(q => q.id === n.quote_id);
    return !!quote && n.status !== 'CLOSED';
  });
  const myNotifications = notifications.filter(n => n.user_id === user?.id || (n.user_id === 'ALL' && n.role === user?.role)).slice(0, 5);
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Broker Dashboard" 
        description="Welcome back, Braemar ACM. View your active RFQs and quotations."
        breadcrumbs={[{ label: 'Broker' }, { label: 'Dashboard' }]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="RFQs Available" value={publishedRFQs.length.toString()} icon={FileText} />
        <KPICard title="Submitted Quotes" value={myQuotes.length.toString()} icon={MessageSquare} />
        <KPICard title="Active Contracts" value="0" icon={FileCheck} />
        <KPICard title="Win Rate" value="0%" icon={Target} trend={{ value: 0, isPositive: true }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DataTable 
          title="Recent Quotations" 
          data={myQuotes.map(q => {
            const r = rfqs.find(rfq => rfq.id === q.rfq_id);
            return {
              id: q.id,
              rfq: r?.rfq_id || 'Unknown',
              commodity: r?.commodity || 'Unknown',
              vessel: q.vessel_name || 'Unknown',
              rate: `$${q.quoted_rate.toFixed(2)}`,
              status: q.status,
              updated: new Date(q.updated_at).toLocaleDateString()
            };
          })}
          columns={[
            { header: 'RFQ', accessorKey: 'rfq' },
            { header: 'Commodity', accessorKey: 'commodity' },
            { header: 'Vessel', accessorKey: 'vessel' },
            { header: 'Rate', accessorKey: 'rate' },
            { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
            { header: 'Updated', accessorKey: 'updated' },
          ]}
        />

        <DataTable 
          title="Active Negotiations" 
          data={myNegotiations.map(n => {
            const quote = myQuotes.find(q => q.id === n.quote_id);
            const rfq = rfqs.find(r => r.id === n.rfq_id);
            return {
              id: n.id,
              rfq: rfq?.rfq_id || 'Unknown',
              charterer: 'Chartering Officer', // Or fetch from Users if available
              vessel: quote?.vessel_name || 'Unknown',
              rate: `$${n.current_quote.toFixed(2)}`,
              status: n.status,
              updated: new Date(n.updated_at || n.created_at).toLocaleDateString()
            };
          })}
          columns={[
            { header: 'RFQ', accessorKey: 'rfq' },
            { header: 'Charterer', accessorKey: 'charterer' },
            { header: 'Vessel', accessorKey: 'vessel' },
            { header: 'Current Rate', accessorKey: 'rate' },
            { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
            { header: 'Action', accessorKey: 'id', cell: (item: any) => (
               <button 
                  onClick={() => navigate('/broker/negotiation', { state: { negotiationId: item.id } })}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
               >
                  View
               </button>
            )}
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 mt-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold text-lg mb-4">Urgent Actions</h3>
          <div className="space-y-4">
            {myNotifications.length === 0 ? (
              <div className="text-slate-500 text-sm">No new notifications.</div>
            ) : (
              myNotifications.map((notif, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-100 dark:border-amber-800">
                  <div>
                    <p className="font-medium text-amber-900 dark:text-amber-100">{notif.title}</p>
                    <p className="text-xs text-amber-700 dark:text-amber-400">{notif.message}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-amber-700 border-amber-300 hover:bg-amber-100"
                    onClick={() => {
                      if (notif.entity_type === 'RFQ') navigate('/broker/rfq');
                      else navigate('/broker/dashboard');
                    }}
                  >
                    View
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
