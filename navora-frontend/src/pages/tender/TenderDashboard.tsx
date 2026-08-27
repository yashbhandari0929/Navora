import { PageHeader } from '@/components/common/PageHeader';
import { KPICard } from '@/components/common/KPICard';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { FileCheck, TrendingDown, Clock, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';

export const TenderDashboard = () => {
  const navigate = useNavigate();
  const { tenders } = useAppStore();

  const formattedTenders = tenders.map(tender => {
    const mlBenchmark = tender.ml_benchmark_rate || 0;
    const currentRate = tender.final_negotiated_rate || tender.initial_rate || 0;
    const savings = tender.total_savings || 0;

    return {
      id: tender.id,
      tender: tender.tender_id || tender.id,
      rfq: tender.rfq?.rfqId || 'N/A',
      broker: tender.broker?.companyName || tender.broker?.company_name || tender.broker?.name || 'N/A',
      freight: `$${currentRate.toFixed(2)}`,
      savingsValue: savings,
      savings: `${savings >= 0 ? '$' : '-$'}${Math.abs(savings).toLocaleString()}`,
      status: tender.status
    };
  });

  const pendingApprovals = formattedTenders.filter(t => t.status === 'PENDING_APPROVAL').length;
  const approvedTenders = formattedTenders.filter(t => t.status === 'APPROVED').length;
  
  const totalSavings = formattedTenders.reduce((sum, t) => sum + t.savingsValue, 0);
  const avgFreight = formattedTenders.length > 0 
    ? formattedTenders.reduce((sum, t) => sum + parseFloat(t.freight.replace('$', '')), 0) / formattedTenders.length 
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Tender Committee Dashboard" 
        description="Review and approve final fixture tenders recommended by Chartering."
        breadcrumbs={[{ label: 'Tender Committee' }, { label: 'Dashboard' }]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Pending Approvals" value={pendingApprovals.toString()} icon={Clock} className="border-l-4 border-l-amber-500" />
        <KPICard title="Est. Savings (YTD)" value={`$${totalSavings.toLocaleString()}`} icon={TrendingDown} trend={{ value: 12.5, isPositive: true }} />
        <KPICard title="Average Freight" value={`$${avgFreight.toFixed(2)}/MT`} icon={FileCheck} />
        <KPICard title="Approved Tenders" value={approvedTenders.toString()} icon={ShieldCheck} />
      </div>

      <DataTable 
        title="Recent Tenders" 
        data={formattedTenders}
        columns={[
          { header: 'Tender ID', accessorKey: 'tender', cell: (item: any) => <span className="font-medium text-slate-900 dark:text-white">{item.tender}</span> },
          { header: 'RFQ', accessorKey: 'rfq' },
          { header: 'Broker', accessorKey: 'broker' },
          { header: 'Agreed Freight', accessorKey: 'freight', cell: (item: any) => <span className="font-semibold text-blue-600 dark:text-blue-400">{item.freight}</span> },
          { header: 'Savings', accessorKey: 'savings', cell: (item: any) => <span className={item.savingsValue < 0 ? 'text-red-600' : 'text-emerald-600'}>{item.savings}</span> },
          { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
          { 
            header: 'Action', 
            accessorKey: 'action', 
            cell: (item: any) => (
              item.status === 'PENDING_APPROVAL' ? (
                <Button size="sm" onClick={() => navigate('/tender/comparison', { state: { tenderId: item.id } })} className="bg-blue-600 hover:bg-blue-700">Review</Button>
              ) : (
                <Button size="sm" variant="outline">View</Button>
              )
            )
          },
        ]}
      />
    </div>
  );
};
