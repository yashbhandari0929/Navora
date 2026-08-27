import { Package, AlertCircle, Clock, Truck } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { KPICard } from '@/components/common/KPICard';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { AIRecommendationCard } from '@/components/common/AIRecommendationCard';



import { useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { format } from 'date-fns';

const columns = [
  { header: 'Request ID', accessorKey: 'request_id', cell: (item: any) => <span className="font-medium text-blue-600 dark:text-blue-400">{item.request_id}</span> },
  { header: 'Commodity', accessorKey: 'commodity' },
  { header: 'Qty (MT)', accessorKey: 'cargo_quantity', cell: (item: any) => item.cargo_quantity.toLocaleString() },
  { header: 'Destination', accessorKey: 'destination_port' },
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

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Procurement Dashboard" 
        description="Overview of current inventory levels and procurement requests."
        breadcrumbs={[{ label: 'Procurement' }, { label: 'Dashboard' }]}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Current Inventory" value="2.4M MT" icon={Package} trend={{ value: 5.2, isPositive: true }} />
        <KPICard title="Critical Stock" value="3 items" icon={AlertCircle} className="border-l-4 border-l-red-500" />
        <KPICard title="Pending Requests" value={procurementRequests.filter(r => r.status === 'SUBMITTED').length.toString()} icon={Clock} />
        <KPICard title="In Transit" value="450K MT" icon={Truck} trend={{ value: 12, isPositive: false }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}


        {/* Action Panel / ML Recommendation Preview */}
        <div className="lg:col-span-1">
          <AIRecommendationCard />
        </div>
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
