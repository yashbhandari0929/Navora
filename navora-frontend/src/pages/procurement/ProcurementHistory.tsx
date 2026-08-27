import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

const historyData = [
  { id: 'REQ-2026-001', commodity: 'Iron Ore Fines', quantity: 150000, origin: 'Hedland', destination: 'Paradip', laycan: 'Oct 15 - Oct 25', status: 'PENDING', submittedDate: '2026-08-25' },
  { id: 'REQ-2026-002', commodity: 'Coking Coal', quantity: 75000, origin: 'Hay Point', destination: 'Haldia', laycan: 'Oct 01 - Oct 10', status: 'SOURCED', submittedDate: '2026-08-22' },
  { id: 'REQ-2026-003', commodity: 'Limestone', quantity: 50000, origin: 'Mina Saqr', destination: 'Vizag', laycan: 'Sep 20 - Sep 30', status: 'APPROVED', submittedDate: '2026-08-20' },
  { id: 'REQ-2026-004', commodity: 'Thermal Coal', quantity: 120000, origin: 'Richards Bay', destination: 'Mundra', laycan: 'Sep 10 - Sep 20', status: 'COMPLETED', submittedDate: '2026-08-10' },
  { id: 'REQ-2026-005', commodity: 'Coking Coal', quantity: 80000, origin: 'Gladstone', destination: 'Paradip', laycan: 'Aug 15 - Aug 25', status: 'COMPLETED', submittedDate: '2026-07-25' },
];

export const ProcurementHistory = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = historyData.filter(item => 
    item.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.commodity.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Request ID', accessorKey: 'id', cell: (item: any) => <span className="font-medium text-blue-600 dark:text-blue-400">{item.id}</span> },
    { header: 'Commodity', accessorKey: 'commodity' },
    { header: 'Qty (MT)', accessorKey: 'quantity', cell: (item: any) => item.quantity.toLocaleString() },
    { header: 'Origin - Destination', accessorKey: 'route', cell: (item: any) => `${item.origin} to ${item.destination}` },
    { header: 'Laycan Window', accessorKey: 'laycan' },
    { header: 'Submitted', accessorKey: 'submittedDate' },
    { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Procurement History" 
        description="View past and current cargo procurement requests."
        breadcrumbs={[{ label: 'Procurement' }, { label: 'History' }]}
      />

      <DataTable 
        data={filteredData} 
        columns={columns}
        action={
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
            <Input 
              placeholder="Search by ID or commodity..." 
              className="pl-9 w-[300px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        }
      />
    </div>
  );
};
