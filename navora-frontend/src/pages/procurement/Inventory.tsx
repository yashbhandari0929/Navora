import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter, Download } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';

const inventoryData = [
  { id: 'MAT-001', material: 'Iron Ore Fines', grade: '62% Fe', location: 'Paradip Port Yard', stock: 1250000, capacity: 1500000, status: 'HEALTHY', lastUpdated: '2 hours ago' },
  { id: 'MAT-002', material: 'Coking Coal', grade: 'Premium Low Vol', location: 'Haldia Port Yard', stock: 120000, capacity: 500000, status: 'CRITICAL', lastUpdated: '5 hours ago' },
  { id: 'MAT-003', material: 'Limestone', grade: 'SMS Grade', location: 'Vizag Port Yard', stock: 450000, capacity: 600000, status: 'HEALTHY', lastUpdated: '1 day ago' },
  { id: 'MAT-004', material: 'Thermal Coal', grade: '5000 GAR', location: 'Plant A Silo', stock: 85000, capacity: 100000, status: 'HEALTHY', lastUpdated: '3 hours ago' },
  { id: 'MAT-005', material: 'Manganese Ore', grade: '44% Mn', location: 'Plant B Yard', stock: 12000, capacity: 50000, status: 'WARNING', lastUpdated: '12 hours ago' },
];

export const Inventory = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = inventoryData.filter(item => 
    item.material.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Material ID', accessorKey: 'id', cell: (item: any) => <span className="font-mono text-xs">{item.id}</span> },
    { header: 'Material', accessorKey: 'material', cell: (item: any) => <span className="font-medium text-slate-900 dark:text-slate-100">{item.material}</span> },
    { header: 'Grade', accessorKey: 'grade' },
    { header: 'Location', accessorKey: 'location' },
    { 
      header: 'Stock (MT)', 
      accessorKey: 'stock', 
      cell: (item: any) => (
        <div className="w-full min-w-[120px]">
          <div className="flex justify-between text-xs mb-1">
            <span>{item.stock.toLocaleString()}</span>
            <span className="text-slate-500">{item.capacity.toLocaleString()}</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${item.status === 'CRITICAL' ? 'bg-red-500' : item.status === 'WARNING' ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${(item.stock / item.capacity) * 100}%` }}
            />
          </div>
        </div>
      ) 
    },
    { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
    { header: 'Last Updated', accessorKey: 'lastUpdated', cell: (item: any) => <span className="text-slate-500 text-sm">{item.lastUpdated}</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Raw Material Inventory" 
        description="Monitor real-time stock levels across all ports and plant yards."
        breadcrumbs={[{ label: 'Procurement' }, { label: 'Inventory' }]}
        action={
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>
        }
      />

      <DataTable 
        data={filteredData} 
        columns={columns}
        action={
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input 
                placeholder="Search material or location..." 
                className="pl-9 w-[250px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        }
      />
    </div>
  );
};
