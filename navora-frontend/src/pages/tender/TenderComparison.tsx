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
  const { tenders, brokerQuotations, rfqs, approveTender, rejectTender } = useAppStore();

  const tenderId = location.state?.tenderId;
  const tender = tenders.find(t => t.id === tenderId);
  const rfq = tender ? tender.rfq : null;
  const selectedQuote = tender ? tender.brokerQuotation : null;

  if (!tender || !rfq || !selectedQuote) {
    return <div className="p-8 text-center text-slate-500">Tender not found.</div>;
  }

  // Find all other quotes for this RFQ to compare against
  const allQuotesForRfq = brokerQuotations.filter(q => q.rfq_id === rfq.rfqId);

  const mlBenchmark = tender.ml_benchmark_rate || 0; // Backend provided
  const currentRate = tender.final_negotiated_rate || tender.initial_rate || 0;
  const savings = tender.total_savings || 0;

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
        description={`Compare finalized quotations for ${rfq.rfqId} and approve the final fixture.`}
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
              <h3 className="text-[20px] font-semibold text-white tracking-tight">AI Recommendation: {tender.broker?.companyName || 'Unknown Broker'}</h3>
              <span className="bg-blue-600 text-white text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-widest">Top Pick</span>
            </div>
            <p className="text-slate-300 max-w-3xl text-[14px] leading-relaxed font-medium">
              Based on the ML benchmark (${mlBenchmark.toFixed(2)}/MT), {tender.broker?.companyName}'s negotiated rate of ${currentRate.toFixed(2)}/MT yields <strong className="text-white">${Math.abs(savings).toLocaleString()} in savings</strong>. 
              Vessel {tender.vessel?.vesselName || 'Unknown'} is compatible with port draft limits.
            </p>
          </div>
        </div>
      </div>

      {allQuotesForRfq.length === 0 ? (
         <div className="p-8 text-center text-slate-500">No comparison quotations available for this RFQ.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {allQuotesForRfq.map((quote) => {
            const isSelected = quote.id === selectedQuote.id;
            // Best effort to find negotiation rate, otherwise fallback to quoted rate
            const neg = quote.negotiations && quote.negotiations.length > 0 ? quote.negotiations[0] : null;
            const quoteRate = neg?.currentQuote || neg?.finalQuote || quote.quoted_rate;
            const quoteSavings = (mlBenchmark - quoteRate) * rfq.cargoQuantity;

            return (
              <Card key={quote.id} className={`relative overflow-hidden bg-white dark:bg-slate-950 transition-200 shadow-sm ${isSelected ? 'border-[2px] border-blue-600 shadow-xl hover-lift transform scale-[1.02] z-10' : 'border border-slate-200 dark:border-slate-800 hover-lift opacity-95'}`}>
                {isSelected && (
                  <>
                    <div className="absolute top-0 inset-x-0 h-1.5 bg-blue-600" />
                    <div className="absolute top-1.5 right-4 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-b-lg uppercase tracking-widest shadow-sm">
                      Recommended
                    </div>
                  </>
                )}
                
                <CardHeader className={isSelected ? "bg-blue-50/30 dark:bg-blue-900/5 p-6 pb-4" : "p-6 pb-4"}>
                  <CardTitle className="text-[18px] font-bold flex justify-between items-center text-slate-900 dark:text-white pt-2">
                    {quote.broker_name}
                  </CardTitle>
                  <div className="mt-4">
                    <span className={`text-[28px] font-bold tracking-tight ${isSelected ? 'text-blue-700 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>${quoteRate.toFixed(2)}</span>
                    <span className="text-[14px] font-medium text-slate-500"> / MT</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5 p-6 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1 text-[14px]">
                    <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-3">
                      <span className="text-slate-500 font-medium">Vessel</span>
                      <span className={`font-medium ${isSelected ? 'text-slate-900 dark:text-white font-semibold' : 'text-slate-700 dark:text-slate-300'}`}>{quote.vessel_name || quote.vessel_id}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                      <span className="text-slate-500 font-medium">Class</span>
                      <span className={`font-medium ${isSelected ? 'text-slate-900 dark:text-white font-semibold' : 'text-slate-700 dark:text-slate-300'}`}>{rfq.vesselClass}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                      <span className="text-slate-500 font-medium">Laycan</span>
                      <span className={`font-medium ${isSelected ? 'text-slate-900 dark:text-white font-semibold' : 'text-slate-700 dark:text-slate-300'}`}>{quote.laycan_start} - {quote.laycan_end}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 py-3">
                      <span className="text-slate-500 font-medium">Compatibility Risk</span>
                      <span className="font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-2 py-0.5 rounded"><CheckCircle2 className="w-3.5 h-3.5" /> Low</span>
                    </div>
                    <div className="flex justify-between pt-3">
                      <span className="text-slate-500 font-medium">Savings vs BM</span>
                      <span className={`font-bold flex items-center gap-1 ${quoteSavings >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        <TrendingDown className="w-4 h-4" /> ${Math.abs(quoteSavings).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className={`${isSelected ? 'bg-slate-50 dark:bg-slate-900/50' : 'bg-slate-50 dark:bg-slate-900/50'} flex justify-between gap-3 p-6 border-t border-slate-100 dark:border-slate-800`}>
                  {isSelected ? (
                    <>
                      <Button onClick={handleReject} variant="outline" className="flex-1 h-11 text-[14px] font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
                        <XCircle className="w-4 h-4 mr-2" /> Reject
                      </Button>
                      <Button onClick={handleApprove} className="flex-1 h-11 text-[14px] font-semibold bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20">
                        <CheckCircle2 className="w-4 h-4 mr-2" /> Approve
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" className="w-full h-11 text-[14px] font-medium border-slate-300">Request Revision</Button>
                      <Button variant="secondary" className="w-full h-11 text-[14px] font-medium" disabled>Approve</Button>
                    </>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
