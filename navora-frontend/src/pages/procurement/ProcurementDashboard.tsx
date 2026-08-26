import { Package, AlertCircle, Clock, Truck } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { KPICard } from '@/components/common/KPICard';
import { ChartCard } from '@/components/charts/ChartCard';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const mockInventoryData = [
  { month: 'Jan', ironOre: 4000, coal: 2400 },
  { month: 'Feb', ironOre: 3000, coal: 1398 },
  { month: 'Mar', ironOre: 2000, coal: 9800 },
  { month: 'Apr', ironOre: 2780, coal: 3908 },
  { month: 'May', ironOre: 1890, coal: 4800 },
  { month: 'Jun', ironOre: 2390, coal: 3800 },
];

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
        <div className="lg:col-span-2">
          <ChartCard title="Inventory Trend (6 Months)" description="Iron Ore vs Coking Coal levels in MT" height={350}>
            <BarChart data={mockInventoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Legend iconType="circle" />
              <Bar dataKey="ironOre" name="Iron Ore" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="coal" name="Coking Coal" fill="#0f172a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
        </div>

        {/* Action Panel / ML Recommendation Preview */}
        <div className="lg:col-span-1">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl p-6 text-white h-full shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-white/20 px-2 py-1 rounded text-xs font-semibold uppercase tracking-wider">AI Insight</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Spot vs COA Opportunity</h3>
              <p className="text-blue-100 text-sm mb-6">
                Our model predicts a 15% drop in spot freight rates for the Australia-India route over the next 14 days. Delaying the next Coking Coal RFQ is recommended.
              </p>
            </div>
            <button className="bg-white text-blue-700 font-medium py-2 px-4 rounded-lg hover:bg-slate-50 transition-colors w-full">
              View Detailed Forecast
            </button>
          </div>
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
