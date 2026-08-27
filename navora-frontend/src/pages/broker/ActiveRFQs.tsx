import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';

export const ActiveRFQs = () => {
  const navigate = useNavigate();
  const { rfqs, procurementRequests } = useAppStore();

  const publishedRFQs = rfqs
    .filter(r => r.status === 'PUBLISHED')
    .map(rfq => {
      const pr = procurementRequests.find(p => p.id === rfq.procurement_request_id);
      return {
        id: rfq.id, // Store ID
        rfq_id: rfq.rfq_id, // Display ID
        commodity: rfq.commodity,
        quantity: rfq.cargo_quantity,
        route: `${rfq.origin_port} - ${rfq.destination_port}`,
        laycan: pr ? pr.required_delivery_date : '',
        deadline: rfq.submission_deadline,
      };
    });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Active RFQs" 
        description="Available Requests for Quotation open for bidding."
        breadcrumbs={[{ label: 'Broker' }, { label: 'Active RFQs' }]}
      />

      <DataTable 
        data={publishedRFQs} 
        columns={[
          { header: 'RFQ ID', accessorKey: 'rfq_id', cell: (item: any) => <span className="font-medium text-blue-600 dark:text-blue-400">{item.rfq_id}</span> },
          { header: 'Commodity', accessorKey: 'commodity' },
          { header: 'Qty (MT)', accessorKey: 'quantity', cell: (item: any) => item.quantity.toLocaleString() },
          { header: 'Route', accessorKey: 'route' },
          { header: 'Laycan', accessorKey: 'laycan' },
          { header: 'Deadline', accessorKey: 'deadline', cell: (item: any) => <span className="text-amber-600 font-medium">{item.deadline}</span> },
          { 
            header: 'Action', 
            accessorKey: 'id', 
            cell: (item: any) => {
              if (item.negotiation_id) {
                return (
                  <Button size="sm" onClick={() => navigate(`/broker/negotiations/${item.negotiation_id}`)} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                    Negotiate
                  </Button>
                );
              } else if (item.quotation_id) {
                return (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 whitespace-nowrap">
                    Awaiting Chartering
                  </span>
                );
              } else {
                return (
                  <Button size="sm" onClick={() => navigate('/broker/quotation', { state: { rfqId: item.id } })} className="bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900">
                    Submit Quote
                  </Button>
                );
              }
            }
          },
        ]}
      />
    </div>
  );
};
