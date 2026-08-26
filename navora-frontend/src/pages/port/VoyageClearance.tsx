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

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Voyage & Customs Clearance" 
        description="Process NOR (Notice of Readiness), SOF (Statement of Facts), and port clearances."
        breadcrumbs={[{ label: 'Port Operations' }, { label: 'Voyage Clearance' }]}
      />

      <DataTable 
        data={voyages} 
        columns={[
          { header: 'Vessel', accessorKey: 'vessel_name', cell: (item: any) => <span className="font-medium text-slate-900 dark:text-white">{item.vessel_name}</span> },
          { header: 'Destination', accessorKey: 'destination_port' },
          { header: 'Cargo (MT)', accessorKey: 'cargo_quantity' },
          { header: 'Clearance Status', accessorKey: 'voyage_status', cell: (item: any) => <StatusBadge status={item.voyage_status} /> },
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
