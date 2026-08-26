import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle, XCircle, TrendingDown, ShieldAlert } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';

export const TenderComparison = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { tenders, rfqs, brokerQuotations, negotiations, approveTender, rejectTender } = useAppStore();

  const tenderId = location.state?.tenderId;
  const tender = tenders.find(t => t.id === tenderId);
  const negotiation = tender ? negotiations.find(n => n.id === tender.negotiation_id) : null;
  const rfq = negotiation ? rfqs.find(r => r.id === negotiation.rfq_id) : null;
  const quote = negotiation ? brokerQuotations.find(q => q.id === negotiation.quote_id) : null;

  if (!tender || !rfq || !quote || !negotiation) {
    return <div className="p-8 text-center text-slate-500">Tender not found.</div>;
  }

  const mlBenchmark = 27.80; // Dummy benchmark
  const savings = (mlBenchmark - negotiation.current_quote) * rfq.cargo_quantity;

  const handleApprove = () => {
    if (!user) return;
    approveTender(tender.id, user);
    navigate('/tender/dashboard');
  };

  const handleReject = () => {
    if (!user) return;
    rejectTender(tender.id, 'Rejected in comparison view', user);
    navigate('/tender/dashboard');
  };

  return (
    <div className="space-y-8 max-w-[1200px] mx-auto">
      <PageHeader 
        title="Tender Comparison" 
        description={`Compare finalized quotations for ${rfq.rfq_id} and approve the final fixture.`}
        breadcrumbs={[{ label: 'Tender Committee' }, { label: 'Approval Queue' }, { label: 'Comparison' }]}
        action={
          <div className="flex gap-3">
            <Button variant="outline" className="h-10 text-[14px] font-medium" onClick={() => navigate('/tender/queue')}>Back to Queue</Button>
            <Button className="h-10 bg-blue-600 hover:bg-blue-700 text-white font-medium text-[14px]">Export PDF Report</Button>
          </div>
        }
      />

      {/* AI Recommendation Highlight */}
      <div className="bg-[#0F172A] rounded-2xl p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between mb-10 relative overflow-hidden border border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/40 via-transparent to-transparent opacity-60"></div>
        <div className="flex items-start gap-5 relative z-10">
          <div className="bg-blue-600/20 p-4 rounded-xl border border-blue-500/30 shadow-inner">
            <CheckCircle2 className="h-8 w-8 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-[20px] font-semibold text-white tracking-tight">AI Recommendation: {quote.broker_id}</h3>
              <span className="bg-blue-600 text-white text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-widest">Top Pick</span>
            </div>
            <p className="text-slate-300 max-w-3xl text-[14px] leading-relaxed font-medium">
              Based on the ML benchmark (${mlBenchmark.toFixed(2)}/MT), {quote.broker_id}'s negotiated rate of ${negotiation.current_quote.toFixed(2)}/MT yields <strong className="text-white">${Math.abs(savings).toLocaleString()} in savings</strong>. 
              Vessel {quote.notes || quote.vessel_id} ({rfq.vessel_class}) is 100% compatible with port draft limits. Historical broker reliability is 9.2/10.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Option A (Recommended) */}
        <Card className="border-[2px] border-blue-600 shadow-xl relative overflow-hidden bg-white dark:bg-slate-950 transition-200 hover-lift transform scale-[1.02] z-10">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-blue-600" />
          <div className="absolute top-1.5 right-4 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-b-lg uppercase tracking-widest shadow-sm">
            Recommended
          </div>
          <CardHeader className="bg-blue-50/30 dark:bg-blue-900/5 p-6 pb-4">
            <CardTitle className="text-[18px] font-bold flex justify-between items-center text-slate-900 dark:text-white pt-2">
              {quote.broker_id}
            </CardTitle>
            <div className="mt-4">
              <span className="text-[28px] font-bold tracking-tight text-blue-700 dark:text-blue-400">${negotiation.current_quote.toFixed(2)}</span>
              <span className="text-[14px] font-medium text-slate-500"> / MT</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 p-6 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1 text-[14px]">
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-3">
                <span className="text-slate-500 font-medium">Vessel</span>
                <span className="font-semibold text-slate-900 dark:text-white">{quote.notes || quote.vessel_id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Class</span>
                <span className="font-semibold text-slate-900 dark:text-white">{rfq.vessel_class}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Laycan</span>
                <span className="font-semibold text-slate-900 dark:text-white">{quote.laycan_start} - {quote.laycan_end}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Compatibility Risk</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-2 py-0.5 rounded"><CheckCircle2 className="w-3.5 h-3.5" /> Low</span>
              </div>
              <div className="flex justify-between pt-3">
                <span className="text-slate-500 font-medium">Savings vs BM</span>
                <span className={`font-bold flex items-center gap-1 ${savings >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  <TrendingDown className="w-4 h-4" /> ${Math.abs(savings).toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-slate-50 dark:bg-slate-900/50 flex justify-between gap-3 p-6 border-t border-slate-100 dark:border-slate-800">
            <Button onClick={handleReject} variant="outline" className="flex-1 h-11 text-[14px] font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
              <XCircle className="w-4 h-4 mr-2" /> Reject
            </Button>
            <Button onClick={handleApprove} className="flex-1 h-11 text-[14px] font-semibold bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20">
              <CheckCircle2 className="w-4 h-4 mr-2" /> Approve
            </Button>
          </CardFooter>
        </Card>

        {/* Option B */}
        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm transition-200 hover-lift relative opacity-95">
          <CardHeader className="p-6 pb-4">
            <CardTitle className="text-[18px] font-semibold flex justify-between items-center text-slate-700 dark:text-slate-200 pt-2">
              Alternative Broker A
            </CardTitle>
            <div className="mt-4">
              <span className="text-[28px] font-bold tracking-tight text-slate-700 dark:text-slate-300">${(negotiation.current_quote + 0.50).toFixed(2)}</span>
              <span className="text-[14px] font-medium text-slate-500"> / MT</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 p-6 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1 text-[14px]">
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-3">
                <span className="text-slate-500 font-medium">Vessel</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">MV Dummy Trader</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Class</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{rfq.vessel_class}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Laycan</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{quote.laycan_start} - {quote.laycan_end}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Compatibility Risk</span>
                <span className="font-bold text-amber-600 flex items-center gap-1.5 bg-amber-50 px-2 py-0.5 rounded"><AlertCircle className="w-3.5 h-3.5" /> Medium</span>
              </div>
              <div className="flex justify-between pt-3">
                <span className="text-slate-500 font-medium">Savings vs BM</span>
                <span className="font-bold text-red-600">-${(0.50 * rfq.cargo_quantity).toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-slate-50 dark:bg-slate-900/50 flex flex-col gap-3 p-6 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" className="w-full h-11 text-[14px] font-medium border-slate-300">Request Revision</Button>
            <Button variant="secondary" className="w-full h-11 text-[14px] font-medium" disabled>Approve</Button>
          </CardFooter>
        </Card>

        {/* Option C */}
        <Card className="border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 shadow-sm opacity-70">
          <CardHeader className="p-6 pb-4">
            <CardTitle className="text-[18px] font-semibold flex justify-between items-center text-slate-500 pt-2">
              Alternative Broker B
            </CardTitle>
            <div className="mt-4 opacity-70">
              <span className="text-[28px] font-bold tracking-tight text-slate-500">${(negotiation.current_quote + 1.00).toFixed(2)}</span>
              <span className="text-[14px] font-medium text-slate-400"> / MT</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 p-6 border-t border-slate-200 dark:border-slate-800/50">
            <div className="space-y-1 text-[14px]">
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800/50 pb-3">
                <span className="text-slate-500 font-medium">Vessel</span>
                <span className="font-medium text-slate-500">MV Star Ocean</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Class</span>
                <span className="font-medium text-slate-500">{rfq.vessel_class}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Laycan</span>
                <span className="font-medium text-slate-500">{quote.laycan_start} - {quote.laycan_end}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800/50 py-3">
                <span className="text-slate-500 font-medium">Compatibility Risk</span>
                <span className="font-bold text-red-500 flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5" /> High</span>
              </div>
              <div className="flex justify-between pt-3">
                <span className="text-slate-500 font-medium">Savings vs BM</span>
                <span className="font-bold text-red-500">-${(1.00 * rfq.cargo_quantity).toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-slate-100/50 dark:bg-slate-800/30 flex justify-between gap-3 p-6 border-t border-slate-200 dark:border-slate-800">
            <Button variant="outline" className="w-full h-11 text-[14px] font-medium text-slate-400 cursor-not-allowed" disabled>Rejected</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};
