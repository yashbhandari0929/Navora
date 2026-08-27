import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { format } from 'date-fns';

export const ProcurementHistory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { procurementRequests, fetchProcurementRequests } = useAppStore();

  useEffect(() => {
    fetchProcurementRequests();
  }, [fetchProcurementRequests]);

  const completedRequests = procurementRequests.filter(req => req.status === 'COMPLETED');

  const filteredData = completedRequests.filter(item => 
    item.request_id?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.commodity?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Request ID', accessorKey: 'request_id', cell: (item: any) => <span className="font-medium text-blue-600 dark:text-blue-400">{item.request_id}</span> },
    { header: 'Commodity', accessorKey: 'commodity' },
    { header: 'Qty (MT)', accessorKey: 'cargo_quantity', cell: (item: any) => item.cargo_quantity ? item.cargo_quantity.toLocaleString() : 'N/A' },
    { header: 'Route', accessorKey: 'route', cell: (item: any) => `${item.origin_port || 'N/A'} → ${item.destination_port || 'N/A'}` },
    { header: 'Broker', accessorKey: 'broker', cell: (item: any) => {
        const approvedTender = item.tenders?.find((t: any) => t.status === 'APPROVED');
        return approvedTender?.broker?.company_name || 'N/A';
    }},
    { header: 'Vessel', accessorKey: 'vessel', cell: (item: any) => {
        const approvedTender = item.tenders?.find((t: any) => t.status === 'APPROVED');
        return approvedTender?.vessel?.vessel_name || 'N/A';
    }},
    { header: 'Freight Rate', accessorKey: 'freight_rate', cell: (item: any) => {
        const approvedTender = item.tenders?.find((t: any) => t.status === 'APPROVED');
        return approvedTender?.final_negotiated_rate ? `$${approvedTender.final_negotiated_rate}/MT` : 'N/A';
    }},
    { header: 'Tender ID', accessorKey: 'tender_id', cell: (item: any) => {
        const approvedTender = item.tenders?.find((t: any) => t.status === 'APPROVED');
        return approvedTender?.tenderId || 'N/A';
    }},
    { header: 'Completed', accessorKey: 'updated_at', cell: (item: any) => item.updated_at ? format(new Date(item.updated_at), 'MMM dd, yyyy') : 'N/A' },
    { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Procurement History" 
        description="View fully completed cargo procurement requests."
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
