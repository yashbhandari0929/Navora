import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';

export const VoyageClearance = () => {
  const { voyages, clearVoyage, updateVoyageStatus } = useAppStore();
  const { user } = useAuthStore();

  const handleAction = (voyageId: string, currentStatus: string) => {
    if (!user) return;
    
    if (currentStatus === 'PENDING_PORT_REVIEW') {
      clearVoyage(voyageId, user);
    } else if (currentStatus === 'CLEARED') {
      updateVoyageStatus(voyageId, 'IN_TRANSIT', user);
    } else if (currentStatus === 'IN_TRANSIT') {
      updateVoyageStatus(voyageId, 'ARRIVED', user);
    } else if (currentStatus === 'ARRIVED') {
      updateVoyageStatus(voyageId, 'LOADING', user); // or unloading depending on port
    }
  };

  const getActionLabel = (status: string) => {
    switch (status) {
      case 'PENDING_PORT_REVIEW': return 'Clear NOR / SOF';
      case 'CLEARED': return 'Mark In Transit';
      case 'IN_TRANSIT': return 'Mark Arrived';
      case 'ARRIVED': return 'Start Operations';
      case 'LOADING':
      case 'UNLOADING': return 'In Progress';
      case 'COMPLETED': return 'Completed';
      default: return 'Update Status';
    }
  };

  const formattedVoyages = voyages.map(v => {
    const rate = v.tender?.finalNegotiatedRate || v.tender?.initialRate || 0;
    return {
      id: v.id,
      voyageId: v.id.substring(0,8).toUpperCase(),
      rfq: v.tender?.rfq?.rfqId || 'N/A',
      broker: v.tender?.broker?.companyName || 'N/A',
      vessel_name: v.vessel_name || v.vessel?.vesselName || 'N/A',
      route: `${v.origin_port || 'N/A'} - ${v.destination_port || 'N/A'}`,
      cargo_quantity: v.cargo_quantity,
      freight: `$${rate.toFixed(2)}`,
      voyage_status: v.voyage_status
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Voyage & Customs Clearance" 
        description="Process NOR (Notice of Readiness), SOF (Statement of Facts), and port clearances."
        breadcrumbs={[{ label: 'Port Operations' }, { label: 'Voyage Clearance' }]}
      />

      <DataTable 
        data={formattedVoyages} 
        columns={[
          { header: 'Fixture ID', accessorKey: 'voyageId', cell: (item: any) => <span className="font-medium text-slate-900 dark:text-white">{item.voyageId}</span> },
          { header: 'RFQ', accessorKey: 'rfq' },
          { header: 'Broker', accessorKey: 'broker' },
          { header: 'Vessel', accessorKey: 'vessel_name' },
          { header: 'Route', accessorKey: 'route' },
          { header: 'Cargo (MT)', accessorKey: 'cargo_quantity' },
          { header: 'Freight', accessorKey: 'freight', cell: (item: any) => <span className="font-semibold text-blue-600 dark:text-blue-400">{item.freight}</span> },
          { header: 'Status', accessorKey: 'voyage_status', cell: (item: any) => <StatusBadge status={item.voyage_status} /> },
          { 
            header: 'Action', 
            accessorKey: 'action', 
            cell: (item: any) => (
              <Button 
                size="sm" 
                variant={['COMPLETED', 'LOADING', 'UNLOADING'].includes(item.voyage_status) ? 'outline' : 'default'} 
                className={!['COMPLETED', 'LOADING', 'UNLOADING'].includes(item.voyage_status) ? 'bg-blue-600 hover:bg-blue-700' : ''}
                onClick={() => handleAction(item.id, item.voyage_status)}
                disabled={['COMPLETED', 'LOADING', 'UNLOADING'].includes(item.voyage_status)}
              >
                {getActionLabel(item.voyage_status)}
              </Button>
            )
          },
        ]}
      />
    </div>
  );
};
