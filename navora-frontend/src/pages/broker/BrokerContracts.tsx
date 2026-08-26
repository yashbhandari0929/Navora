import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

const contracts = [
  { id: 'CON-2026-042', vessel: 'MV Pacific Trader', route: 'Hay Point - Haldia', rate: '$12.50', status: 'COMPLETED', date: '2026-07-15' },
  { id: 'CON-2026-045', vessel: 'MV Ocean Giant', route: 'Hedland - Paradip', rate: '$14.00', status: 'DRAFT', date: '2026-08-25' },
];

export const BrokerContracts = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Contracts & Fixtures" 
        description="Manage your successfully negotiated and signed charter party agreements."
        breadcrumbs={[{ label: 'Broker' }, { label: 'Contracts' }]}
      />

      <DataTable 
        data={contracts} 
        columns={[
          { header: 'Contract ID', accessorKey: 'id', cell: (item: any) => <span className="font-medium text-slate-900 dark:text-slate-100">{item.id}</span> },
          { header: 'Vessel', accessorKey: 'vessel' },
          { header: 'Route', accessorKey: 'route' },
          { header: 'Agreed Rate', accessorKey: 'rate', cell: (item: any) => <span className="font-semibold">{item.rate}</span> },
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
    </div>
  );
};
