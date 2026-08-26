import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';

export const ApprovalQueue = () => {
  const navigate = useNavigate();
  const { tenders, rfqs, brokerQuotations, negotiations } = useAppStore();

  const formattedQueue = tenders
    .filter(t => t.status === 'PENDING_APPROVAL')
    .map(tender => {
      const negotiation = negotiations.find(n => n.id === tender.negotiation_id);
      const rfq = negotiation ? rfqs.find(r => r.id === negotiation.rfq_id) : null;
      const quote = negotiation ? brokerQuotations.find(q => q.id === negotiation.quote_id) : null;
      
      const mlBenchmark = 27.80; // Dummy benchmark
      const currentRate = negotiation?.current_quote || 0;
      const savings = rfq ? (mlBenchmark - currentRate) * rfq.cargo_quantity : 0;

      return {
        id: tender.id,
        tender: tender.id,
        rfq: rfq?.rfq_id || 'Unknown',
        broker: quote?.broker_id || 'Unknown',
        freight: `$${currentRate.toFixed(2)}`,
        benchmark: `$${mlBenchmark.toFixed(2)}`,
        savingsValue: savings,
        savings: `${savings >= 0 ? '$' : '-$'}${Math.abs(savings).toLocaleString()}`,
        risk: 'Low',
        compatibility: '100%',
        status: tender.status
      };
    });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Approval Queue" 
        description="Pending tenders waiting for your commercial and risk evaluation."
        breadcrumbs={[{ label: 'Tender Committee' }, { label: 'Approval Queue' }]}
      />

      <DataTable 
        data={formattedQueue} 
        columns={[
          { header: 'Tender ID', accessorKey: 'tender', cell: (item: any) => <span className="font-medium">{item.tender}</span> },
          { header: 'Broker', accessorKey: 'broker' },
          { header: 'Agreed Freight', accessorKey: 'freight', cell: (item: any) => <span className="font-semibold">{item.freight}</span> },
          { header: 'ML Benchmark', accessorKey: 'benchmark', cell: (item: any) => <span className="text-slate-500">{item.benchmark}</span> },
          { header: 'Savings', accessorKey: 'savings', cell: (item: any) => <span className={`font-medium ${item.savingsValue < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{item.savings}</span> },
          { header: 'Risk', accessorKey: 'risk', cell: (item: any) => <span className={item.risk === 'Low' ? 'text-emerald-600' : 'text-amber-600'}>{item.risk}</span> },
          { header: 'Compatibility', accessorKey: 'compatibility' },
          { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
          { 
            header: 'Action', 
            accessorKey: 'action', 
            cell: (item: any) => (
              <Button size="sm" onClick={() => navigate('/tender/comparison', { state: { tenderId: item.id } })} className="bg-blue-600">Review</Button>
            )
          },
        ]}
      />
    </div>
  );
};
