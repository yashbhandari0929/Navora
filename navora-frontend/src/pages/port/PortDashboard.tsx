import { PageHeader } from '@/components/common/PageHeader';
import { KPICard } from '@/components/common/KPICard';
import { Anchor, Clock, MapPin, Waves, Wind, Navigation, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/store/appStore';

export const PortDashboard = () => {
  const { voyages } = useAppStore();
  const activeVoyages = voyages.filter(v => v.voyage_status !== 'COMPLETED');

  const waitingVoyages = activeVoyages.filter(v => ['PENDING_PORT_REVIEW', 'CLEARED', 'IN_TRANSIT', 'ARRIVED'].includes(v.voyage_status)).length;
  const berthedVoyages = activeVoyages.filter(v => ['LOADING', 'UNLOADING'].includes(v.voyage_status)).length;

  const getStatusIcon = (status: string) => {
    if (['LOADING', 'UNLOADING'].includes(status)) return <Anchor className="w-5 h-5" />;
    return <Clock className="w-5 h-5" />;
  };

  const getStatusColor = (status: string) => {
    if (['LOADING', 'UNLOADING'].includes(status)) return 'bg-emerald-500 shadow-emerald-500/20 text-white';
    return 'bg-amber-500 shadow-amber-500/20 text-white';
  };

  const getStatusBadge = (status: string) => {
    if (['LOADING', 'UNLOADING'].includes(status)) return <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-400 px-2.5 py-1 rounded-full uppercase tracking-wider">Berthed</span>;
    return <span className="text-[11px] font-bold text-amber-700 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-400 px-2.5 py-1 rounded-full uppercase tracking-wider">{status.replace(/_/g, ' ')}</span>;
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Port Operations Dashboard" 
        description="Monitor vessel traffic, berth availability, and marine weather conditions in real-time."
        breadcrumbs={[{ label: 'Port Operations' }, { label: 'Dashboard' }]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Waiting Vessels" value={waitingVoyages.toString()} icon={Anchor} trend={{ value: 1, isPositive: false }} />
        <KPICard title="Avg Waiting Time" value="1.2 Days" icon={Clock} />
        <KPICard title="Berth Occupancy" value="85%" icon={MapPin} className="border-t-4 border-t-blue-500 rounded-t-sm" />
        <KPICard title="Port Traffic" value="High" icon={Waves} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="h-full shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
            <CardHeader className="p-6 border-b border-slate-100 dark:border-slate-800/50">
              <CardTitle className="text-[16px] font-semibold">Live Vessel Queue Timeline</CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-10 relative before:absolute before:inset-0 before:ml-[1.4rem] md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-blue-600 before:via-blue-300 before:to-slate-200 dark:before:to-slate-800">
                
                {activeVoyages.length === 0 ? (
                  <div className="text-center text-slate-500 py-8">No active voyages in port queue.</div>
                ) : (
                  activeVoyages.map((voyage, index) => (
                    <div key={voyage.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className={`flex items-center justify-center w-12 h-12 rounded-full border-4 border-white dark:border-slate-950 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-lg z-10 ${getStatusColor(voyage.voyage_status)}`}>
                        {getStatusIcon(voyage.voyage_status)}
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900 transition-200 hover-lift relative before:absolute before:top-6 before:-right-2.5 before:w-5 before:h-5 before:bg-white before:border-r before:border-t before:border-slate-200 before:rotate-45 dark:before:bg-slate-900 dark:before:border-slate-800 md:before:block before:hidden md:odd:before:hidden md:even:before:block group-odd:before:-left-2.5 group-odd:before:border-l group-odd:before:border-b group-odd:before:border-r-0 group-odd:before:border-t-0">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">{voyage.vessel_name}</h4>
                          {getStatusBadge(voyage.voyage_status)}
                        </div>
                        <div className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-400 mb-3 font-medium">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {['LOADING', 'UNLOADING'].includes(voyage.voyage_status) ? 'Berth Assigned' : 'Anchorage'}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                          <span>{voyage.cargo_quantity} MT</span>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg flex justify-between items-center border border-slate-100 dark:border-slate-700/50">
                          <div>
                            <p className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold mb-0.5">Dest. Port</p>
                            <p className="text-[13px] font-medium text-slate-800 dark:text-slate-200">{voyage.destination_port}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold mb-0.5">Delay Risk</p>
                            <p className="text-[13px] font-bold text-emerald-600">Low</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Weather Card */}
          <Card className="bg-gradient-to-br from-[#0F172A] to-blue-900 text-white border-none shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-[60px] -mr-20 -mt-20"></div>
            <CardHeader className="pb-2 relative z-10">
              <CardTitle className="text-[16px] flex justify-between items-center">
                <span className="flex items-center gap-2 font-semibold tracking-tight"><MapPin className="h-5 w-5 text-blue-400" /> Paradip Port</span>
                <span className="text-[11px] bg-blue-500/30 border border-blue-400/30 px-2 py-1 rounded font-medium uppercase tracking-wider">Live</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10 p-6">
              <div className="flex items-end gap-3 mb-8">
                <span className="text-[54px] font-bold leading-none tracking-tighter">28°</span>
                <div className="flex flex-col pb-2">
                  <span className="text-[20px] font-medium text-blue-100">C</span>
                  <span className="text-[14px] text-blue-200 font-medium">Partly Cloudy</span>
                </div>
              </div>
              <div className="space-y-4 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
                <div className="flex justify-between items-center pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2 text-blue-100 text-[13px] font-medium">
                    <Wind className="w-4 h-4 text-blue-300" /> Wind Speed
                  </div>
                  <span className="font-semibold text-[14px]">12 knots (SW)</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2 text-blue-100 text-[13px] font-medium">
                    <Waves className="w-4 h-4 text-blue-300" /> Wave Height
                  </div>
                  <span className="font-semibold text-[14px] text-amber-300">1.8m</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-blue-100 text-[13px] font-medium">
                    <AlertTriangle className="w-4 h-4 text-blue-300" /> Cyclone Risk
                  </div>
                  <span className="font-semibold text-[14px] text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Low</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
            <CardHeader className="p-5 border-b border-slate-100 dark:border-slate-800/50">
              <CardTitle className="text-[15px] font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="grid grid-cols-2 gap-3">
                <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-200 border border-slate-100 dark:border-slate-800">
                  <Anchor className="w-6 h-6 mb-1" />
                  <span className="text-[12px] font-semibold text-center leading-tight">Assign Berth</span>
                </button>
                <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-200 border border-slate-100 dark:border-slate-800">
                  <Navigation className="w-6 h-6 mb-1" />
                  <span className="text-[12px] font-semibold text-center leading-tight">Clear Voyage</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
