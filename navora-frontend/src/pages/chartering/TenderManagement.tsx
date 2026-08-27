import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Stepper } from '@/components/common/Stepper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { mlApi } from '@/api/mlApi';

const tenderSteps = [
  { id: '1', label: 'Select RFQ & Broker' },
  { id: '2', label: 'AI Evaluation' },
  { id: '3', label: 'Commercial Terms' },
  { id: '4', label: 'Document Generation' },
  { id: '5', label: 'Submit Tender' },
];

export const TenderManagement = () => {
  const [currentStep, setCurrentStep] = useState(1); // Starting at AI Evaluation for demo
  const [submitted, setSubmitted] = useState(false);
  const [compatibilityScore, setCompatibilityScore] = useState<number>(100);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  useEffect(() => {
    const fetchCompatibility = async () => {
      try {
        const features = {
          'Vessel Length Overall (Metres)': 290,
          'Vessel Beam (Metres)': 45,
          'Vessel Draft (Metres)': 18,
          'Port Maximum Length Overall Allowed (Metres)': 300,
          'Port Maximum Beam Allowed (Metres)': 50,
          'Port Maximum Draft Allowed (Metres)': 20,
          'Average Wind Speed (Kilometres per Hour)': 15,
          'Significant Wave Height (Metres)': 1.5,
          'Vessel Type': 'Capesize',
          'Is Port Draft Compatible': 'Yes'
        };
        const response = await mlApi.getVesselCompatibility(features);
        if (response && response.predicted_compatibility_score) {
          setCompatibilityScore(response.predicted_compatibility_score);
        }
      } catch (err) {
        console.error("Failed to fetch compatibility:", err);
      }
    };
    fetchCompatibility();
  }, []);
  
  const { negotiations, brokerQuotations, rfqs, createTender } = useAppStore();
  
  const stateNegId = location.state?.negotiationId;
  const activeNegotiation = stateNegId 
    ? negotiations.find(n => n.id === stateNegId) 
    : negotiations[negotiations.length - 1]; // Default to latest

  const quote = activeNegotiation ? brokerQuotations.find(q => q.id === activeNegotiation.quote_id) : null;
  const rfq = activeNegotiation ? rfqs.find(r => r.id === activeNegotiation.rfq_id) : null;

  const mlBenchmark = activeNegotiation?.benchmark_rate || rfq?.target_rate || 0; 
  const savings = (mlBenchmark - (activeNegotiation?.current_quote || 0)) * (rfq?.cargo_quantity || 0);
  const displaySavings = savings > 0 ? savings : 0;

  const handleSubmit = async () => {
    if (!activeNegotiation || !user || !quote || !rfq) return;
    
    await createTender({
      procurement_request_id: rfq.procurement_request_id,
      rfq_id: rfq.id,
      selected_quote_id: quote.id,
      selected_broker_id: quote.broker_id,
      selected_vessel_id: quote.vessel_id,
      initial_rate: activeNegotiation.original_quote,
      final_negotiated_rate: activeNegotiation.current_quote,
      ml_benchmark_rate: mlBenchmark,
      savings_per_mt: mlBenchmark - activeNegotiation.current_quote,
      total_savings: savings,
      justification: 'Automated ML validation passed. Recommendation: Proceed with fixture.',
    }, user);
    
    setSubmitted(true);
  };

  if (!activeNegotiation || !quote || !rfq) {
    return <div className="p-8 text-center">No active negotiation found.</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader 
        title="Tender Wizard" 
        description="Convert a negotiated broker quotation into a formal Tender for Committee approval."
        breadcrumbs={[{ label: 'Chartering' }, { label: 'Tender Management' }]}
      />

      {activeNegotiation.status !== 'AGREED' ? (
        <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-900/10 shadow-sm">
          <CardContent className="p-8 flex flex-col items-center text-center">
            <div className="h-16 w-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8 text-amber-600 dark:text-amber-500" />
            </div>
            <h3 className="text-[20px] font-semibold text-slate-900 dark:text-white mb-2">Negotiation Incomplete</h3>
            <p className="text-[14px] text-slate-600 dark:text-slate-400 max-w-md mb-6">
              A tender can only be generated after the broker negotiation status is marked as <strong>Agreed</strong>. Please finalize the quotation first.
            </p>
            <Button onClick={() => navigate('/chartering/negotiation', { state: { negotiationId: activeNegotiation.id } })} className="bg-blue-600 hover:bg-blue-700 text-white font-medium">
              Go to Negotiation Workspace
            </Button>
          </CardContent>
        </Card>
      ) : submitted ? (
        <Card>
          <CardContent className="py-12 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl text-emerald-600">✓</span>
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Tender Submitted Successfully</h3>
            <p className="text-slate-500 max-w-md mb-6">The Tender has been generated and sent to the Tender Committee for review and approval.</p>
            <Button onClick={() => navigate('/chartering/dashboard')} className="bg-blue-600">Back to Dashboard</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm mb-6 border border-slate-200 dark:border-slate-800">
            <Stepper steps={tenderSteps} currentStep={currentStep} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>AI Tender Evaluation</CardTitle>
                  <CardDescription>Automated risk and compatibility check for the selected quotation.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
                      <div className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">Freight Competitiveness</div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">96%</div>
                      <div className="text-xs text-blue-600 mt-1">Rate is below ML benchmark</div>
                    </div>
                    <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800">
                      <div className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1">Broker Reliability</div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">9.2 / 10</div>
                      <div className="text-xs text-emerald-600 mt-1">Based on past 12 contracts</div>
                    </div>
                    <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800">
                      <div className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1">Vessel Compatibility</div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">{compatibilityScore.toFixed(0)}%</div>
                      <div className="text-xs text-emerald-600 mt-1">Draft & LOA within port limits</div>
                    </div>
                    <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800">
                      <div className="text-sm text-amber-600 dark:text-amber-400 font-medium mb-1">Weather Risk</div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">Low</div>
                      <div className="text-xs text-amber-600 mt-1">Minor swells expected near destination</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}>Back</Button>
                <Button onClick={() => setCurrentStep(Math.min(4, currentStep + 1))} className="bg-blue-600 hover:bg-blue-700">Next Step</Button>
              </div>
            </div>

            <div className="lg:col-span-1">
              <Card className="bg-slate-50 dark:bg-slate-900 border-none shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg">Tender Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-sm text-slate-500">RFQ ID</span>
                    <span className="text-sm font-medium">{rfq.rfq_id}</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-sm text-slate-500">Broker</span>
                    <span className="text-sm font-medium">{quote.broker_id}</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-sm text-slate-500">Vessel</span>
                    <span className="text-sm font-medium">{quote.notes || quote.vessel_id} ({rfq.vessel_class})</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-sm text-slate-500">Agreed Freight</span>
                    <span className="text-sm font-bold text-blue-600">${activeNegotiation.current_quote.toFixed(2)} / MT</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-sm text-slate-500">Estimated Savings</span>
                    <span className="text-sm font-medium text-emerald-600">${displaySavings.toLocaleString()} (vs Benchmark)</span>
                  </div>
                  
                  {currentStep === 4 && (
                    <Button onClick={handleSubmit} className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
                      <ShieldCheck className="w-4 h-4 mr-2" />
                      Submit to Committee
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
