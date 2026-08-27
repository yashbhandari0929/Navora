import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';

export const BerthPlanning = () => {
  const { voyages, completeVoyage } = useAppStore();
  const { user } = useAuthStore();
  const activeVoyage = voyages.find(v => ['LOADING', 'UNLOADING'].includes(v.voyage_status));

  const handleComplete = () => {
    if (activeVoyage && user) {
      completeVoyage(activeVoyage.id, user);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Berth Planning & Scheduling" 
        description="Manage port terminal berths and assign incoming vessels."
        breadcrumbs={[{ label: 'Port Operations' }, { label: 'Berth Planning' }]}
        action={<Button className="bg-blue-600">Assign Berth</Button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5].map((berth) => {
          const isOccupied = berth === 4 && activeVoyage;
          const isMaintenance = berth === 2;

          return (
            <Card key={berth} className={`border-l-4 ${isOccupied ? 'border-l-red-500 bg-red-50/10' : isMaintenance ? 'border-l-amber-500 bg-amber-50/10' : 'border-l-emerald-500 bg-emerald-50/10'}`}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Berth {berth}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${isOccupied ? 'bg-red-100 text-red-700' : isMaintenance ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {isOccupied ? 'OCCUPIED' : isMaintenance ? 'MAINTENANCE' : 'AVAILABLE'}
                  </span>
                </div>
                
                {isOccupied ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">{activeVoyage?.vessel_name}</p>
                    <p className="text-xs text-slate-500">Operation: Cargo ({activeVoyage?.cargo_quantity} MT)</p>
                    <div className="h-2 w-full bg-slate-100 rounded-full mt-2">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: '90%' }} />
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-xs text-slate-500">90% Complete</p>
                      <Button size="sm" onClick={handleComplete} className="h-6 text-[10px] bg-emerald-600 hover:bg-emerald-700">Complete Operation</Button>
                    </div>
                  </div>
                ) : isMaintenance ? (
                  <p className="text-sm text-slate-500">Scheduled maintenance until Oct 18.</p>
                ) : (
                  <p className="text-sm text-slate-500">Ready for vessel assignment. Draft limit: 18m.</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
