import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useAppStore } from '@/store/appStore';

export const BrokerContracts = () => {
  const { brokerDashboardContracts } = useAppStore();

  const formattedContracts = brokerDashboardContracts.map(c => {
    return {
      id: c.tenderId || c.id,
      rfq: c.rfq?.rfqId || 'N/A',
      vessel: c.vessel?.vesselName || 'N/A',
      route: `${c.rfq?.originPort || 'Unknown'} - ${c.rfq?.destinationPort || 'Unknown'}`,
      rate: `$${c.finalNegotiatedRate?.toFixed(2)}`,
      status: c.status,
      date: new Date(c.approvedAt || c.createdAt).toLocaleDateString()
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Contracts & Fixtures" 
        description="Manage your successfully negotiated and signed charter party agreements."
        breadcrumbs={[{ label: 'Broker' }, { label: 'Contracts' }]}
      />

      {formattedContracts.length === 0 ? (
        <div className="p-8 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          No contracts found.
        </div>
      ) : (
        <DataTable 
          data={formattedContracts} 
          columns={[
            { header: 'Contract ID', accessorKey: 'id', cell: (item: any) => <span className="font-medium text-slate-900 dark:text-slate-100">{item.id}</span> },
            { header: 'RFQ', accessorKey: 'rfq' },
            { header: 'Vessel', accessorKey: 'vessel' },
            { header: 'Route', accessorKey: 'route' },
            { header: 'Agreed Rate', accessorKey: 'rate', cell: (item: any) => <span className="font-semibold text-blue-600 dark:text-blue-400">{item.rate}</span> },
            { header: 'Date', accessorKey: 'date' },
            { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
            { 
              header: 'Recap', 
              accessorKey: 'action', 
              cell: () => (
                <Button size="icon" variant="ghost" className="text-blue-600">
                  <Download className="h-4 w-4" />
                </Button>
              )
            },
          ]}
        />
      )}
    </div>
  );
};
