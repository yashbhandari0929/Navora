import { Package, Clock, Truck, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { KPICard } from '@/components/common/KPICard';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { format } from 'date-fns';

const columns = [
  { header: 'Request ID', accessorKey: 'request_id', cell: (item: any) => <span className="font-medium text-blue-600 dark:text-blue-400">{item.request_id}</span> },
  { header: 'Commodity', accessorKey: 'commodity' },
  { header: 'Qty (MT)', accessorKey: 'cargo_quantity', cell: (item: any) => item.cargo_quantity ? item.cargo_quantity.toLocaleString() : 'N/A' },
  { header: 'Origin', accessorKey: 'origin_port', cell: (item: any) => item.origin_port || 'N/A' },
  { header: 'Destination', accessorKey: 'destination_port', cell: (item: any) => item.destination_port || 'N/A' },
  { header: 'Delivery Date', accessorKey: 'required_delivery_date', cell: (item: any) => item.required_delivery_date ? format(new Date(item.required_delivery_date), 'MMM dd, yyyy') : 'N/A' },
  { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> },
];

export const ProcurementDashboard = () => {
  const { procurementRequests, fetchProcurementRequests } = useAppStore();
  
  useEffect(() => {
    fetchProcurementRequests();
  }, [fetchProcurementRequests]);

  // Sort by created_at desc
  const sortedRequests = [...procurementRequests].sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const totalRequests = procurementRequests.length;
  const pendingAction = procurementRequests.filter(r => r.status === 'SUBMITTED').length;
  const completed = procurementRequests.filter(r => r.status === 'COMPLETED').length;
  const inProgress = procurementRequests.filter(r => !['COMPLETED', 'REJECTED', 'CANCELLED', 'DRAFT', 'SUBMITTED'].includes(r.status)).length;

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Procurement Dashboard" 
        description="Overview of current procurement requests."
        breadcrumbs={[{ label: 'Procurement' }, { label: 'Dashboard' }]}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Requests" value={totalRequests.toString()} icon={Package} />
        <KPICard title="Pending Action" value={pendingAction.toString()} icon={Clock} className="border-l-4 border-l-yellow-500" />
        <KPICard title="In Progress" value={inProgress.toString()} icon={Truck} className="border-l-4 border-l-blue-500" />
        <KPICard title="Completed" value={completed.toString()} icon={CheckCircle2} className="border-l-4 border-l-green-500" />
      </div>

      {/* Recent Requests Table */}
      <DataTable 
        title="Recent Procurement Requests" 
        data={sortedRequests} 
        columns={columns} 
      />
    </div>
  );
};
