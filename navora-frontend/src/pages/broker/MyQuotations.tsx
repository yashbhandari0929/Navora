import { useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useAppStore } from '@/store/appStore';
import { useNavigate } from 'react-router-dom';

export const MyQuotations = () => {
  const navigate = useNavigate();
  const { brokerDashboardQuotes, fetchBrokerQuotations } = useAppStore();

  useEffect(() => {
    fetchBrokerQuotations();
  }, [fetchBrokerQuotations]);

  const quotationsData = brokerDashboardQuotes.map(q => {
    const isNegotiating = q.status === 'NEGOTIATING' || (q.negotiations && q.negotiations.length > 0);
    return {
      id: q.id,
      rfqId: q.rfq?.rfqId || 'Unknown',
      commodity: q.rfq?.commodity || 'Unknown',
      origin: q.rfq?.originPort || 'Unknown',
      destination: q.rfq?.destinationPort || 'Unknown',
      vessel: q.vessel?.vesselName || 'Unknown',
      rate: `$${q.quotedRate.toFixed(2)}`,
      status: q.status,
      negotiationStatus: isNegotiating ? 'Active' : 'Pending',
      submittedAt: new Date(q.submittedAt).toLocaleDateString(),
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="My Quotations" 
        description="View and manage your submitted quotations."
        breadcrumbs={[{ label: 'Broker' }, { label: 'My Quotations' }]}
      />

      <DataTable 
        data={quotationsData} 
        columns={[
          { header: 'RFQ', accessorKey: 'rfqId' },
          { header: 'Commodity', accessorKey: 'commodity' },
          { header: 'Origin', accessorKey: 'origin' },
          { header: 'Destination', accessorKey: 'destination' },
          { header: 'Vessel', accessorKey: 'vessel' },
          { header: 'Rate', accessorKey: 'rate' },
          { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
          { header: 'Submitted At', accessorKey: 'submittedAt' },
        ]}
      />
    </div>
  );
};
