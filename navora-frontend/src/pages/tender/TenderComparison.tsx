import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CheckCircle2, XCircle, FileText, Ship, MapPin, DollarSign, Handshake } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { DataTable } from '@/components/common/DataTable';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

export const TenderComparison = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { tenders, brokerQuotations, approveTender, rejectTender } = useAppStore();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const tenderId = location.state?.tenderId;
  const tender = tenders.find(t => t.id === tenderId);
  const rfq = tender?.rfq;
  const pr = tender?.procurementRequest || tender?.rfq?.procurementRequest;
  const broker = tender?.broker;
  const vessel = tender?.vessel;
  const quote = tender?.brokerQuotation;
  const negotiation = quote?.negotiations?.[0];

  if (!tender || !rfq || !quote) {
    return <div className="p-8 text-center text-slate-500">Tender not found. Please select a valid tender from the Approval Queue.</div>;
  }

  const allQuotesForRfq = brokerQuotations.filter(q => q.rfq_id === rfq.rfqId || q.rfq_id === rfq.id);
  const currentRate = tender.final_negotiated_rate || tender.initial_rate || 0;
  const savings = tender.total_savings || 0;
  const mlBenchmark = tender.ml_benchmark_rate || 0;
  const brokerName = broker?.companyName || broker?.company_name || broker?.name || quote?.broker_name || 'N/A';

  const handleConfirmApprove = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      await approveTender(tender.id, user);
      setShowApproveDialog(false);
      setShowSuccessDialog(true);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error?.response?.data?.error?.message || 'Failed to approve tender. Please try again.');
      setShowApproveDialog(false);
      setShowErrorDialog(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      await rejectTender(tender.id, rejectionReason || 'Rejected in comparison view', user);
      setShowRejectDialog(false);
      setShowSuccessDialog(true);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error?.response?.data?.error?.message || 'Failed to reject tender. Please try again.');
      setShowRejectDialog(false);
      setShowErrorDialog(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessDialog(false);
    navigate('/tender/dashboard');
  };

  return (
    <div className="space-y-8 max-w-[1200px] mx-auto print:max-w-none print:m-0 print:p-0">
      <div className="print:hidden">
        <PageHeader 
          title="Tender Comparison" 
          description="Review and approve the final tender."
          breadcrumbs={[{ label: 'Tender Committee' }, { label: 'Approval Queue' }, { label: 'Review' }]}
          action={
            <div className="flex gap-3">
              <Button variant="outline" className="h-10 text-[14px] font-medium" onClick={() => navigate('/tender/queue')}>Back to Queue</Button>
              <Button className="h-10 bg-blue-600 hover:bg-blue-700 text-white font-medium text-[14px]" onClick={() => window.print()}>Export PDF Report</Button>
            </div>
          }
        />
      </div>

      <div className="hidden print:block text-center mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">NAVORA</h1>
        <h2 className="text-xl text-slate-600 mt-2 font-medium">TENDER APPROVAL REPORT</h2>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" /> FINAL TENDER DETAILS
          </h2>
          <p className="text-sm text-slate-500 mt-1">Single source of truth for the selected tender.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Tender Info */}
          <div className="p-6 border-b md:border-r border-slate-100 dark:border-slate-800/50">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
               Tender Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Tender ID</span> <span className="font-medium">{tender.tender_id}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span> <span><StatusBadge status={tender.status} /></span></div>
              <div className="flex justify-between"><span className="text-slate-500">Created Date</span> <span className="font-medium">{tender.submitted_for_approval_at ? new Date(tender.submitted_for_approval_at).toLocaleString() : 'N/A'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">RFQ Number</span> <span className="font-medium">{rfq.rfqId}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Procurement Req.</span> <span className="font-medium">{pr?.prNumber || pr?.id || tender.procurement_request_id || 'N/A'}</span></div>
            </div>
          </div>

          {/* Cargo & Route */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800/50">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400" /> Cargo & Route
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Commodity</span> <span className="font-medium">{rfq.commodity}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Quantity</span> <span className="font-medium">{rfq.cargoQuantity?.toLocaleString()} {rfq.unit}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Origin</span> <span className="font-medium">{rfq.originPort}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Destination</span> <span className="font-medium">{rfq.destinationPort}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Laycan</span> <span className="font-medium">{rfq.laycanStartDate ? new Date(rfq.laycanStartDate).toLocaleDateString() : 'N/A'} - {rfq.laycanEndDate ? new Date(rfq.laycanEndDate).toLocaleDateString() : 'N/A'}</span></div>
            </div>
          </div>

          {/* Broker Details */}
          <div className="p-6 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800/50">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
               Broker Details
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Company Name</span> <span className="font-bold text-blue-600 dark:text-blue-400">{brokerName}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Broker ID</span> <span className="font-medium truncate max-w-[200px]">{tender.selected_broker_id}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Contact Email</span> <span className="font-medium">{broker?.email || 'N/A'}</span></div>
            </div>
          </div>

          {/* Vessel Details */}
          <div className="p-6 border-slate-100 dark:border-slate-800/50 border-b md:border-b-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Ship className="w-4 h-4 text-slate-400" /> Vessel Details
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Vessel Name</span> <span className="font-semibold">{vessel?.vesselName || quote?.vesselName || quote?.vessel_name || 'N/A'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">IMO Number</span> <span className="font-medium">{vessel?.imoNumber || quote?.imoNumber || quote?.imo_number || 'N/A'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Vessel Class</span> <span className="font-medium">{vessel?.vesselType || rfq.vesselClass || 'N/A'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">DWT / Capacity</span> <span className="font-medium">{vessel?.dwt || quote?.dwt ? `${(vessel?.dwt || quote?.dwt).toLocaleString()} MT` : 'N/A'}</span></div>
            </div>
          </div>
          
          {/* Commercial Terms */}
          <div className="p-6 border-t md:border-r border-slate-100 dark:border-slate-800/50">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-slate-400" /> Commercial Terms
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Original Quote</span> <span className="font-medium text-slate-500 line-through">${tender.initial_rate?.toFixed(2) || 'N/A'} / MT</span></div>
              <div className="flex justify-between"><span className="text-slate-500 font-medium">Final Negotiated Rate</span> <span className="font-bold text-emerald-600 text-[16px]">${currentRate.toFixed(2)} / MT</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Total Freight Value</span> <span className="font-semibold">${(currentRate * (rfq.cargoQuantity || 0)).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span></div>
              {mlBenchmark > 0 && (
                <>
                  <div className="flex justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/50"><span className="text-slate-500">Database ML Benchmark</span> <span className="font-medium">${mlBenchmark.toFixed(2)} / MT</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Difference from Benchmark</span> <span className={`font-semibold ${savings >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>${Math.abs(savings).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span></div>
                </>
              )}
            </div>
          </div>

          {/* Negotiation Summary */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800/50">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Handshake className="w-4 h-4 text-slate-400" /> Negotiation Summary
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Negotiation ID</span> <span className="font-medium">{negotiation?.id?.substring(0,8).toUpperCase() || 'N/A'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span> <span><StatusBadge status={negotiation?.status || 'FINALIZED'} /></span></div>
              <div className="flex justify-between"><span className="text-slate-500">Final Offer</span> <span className="font-medium">${negotiation?.finalQuote?.toFixed(2) || currentRate.toFixed(2)} / MT</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Last Updated</span> <span className="font-medium">{negotiation?.updatedAt ? new Date(negotiation.updatedAt).toLocaleString() : 'N/A'}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* COMPETING QUOTATIONS */}
      {allQuotesForRfq.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden mt-8">
           <div className="bg-slate-50 dark:bg-slate-900/50 p-6 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">COMPETING QUOTATIONS</h2>
            <p className="text-sm text-slate-500 mt-1">Other finalized quotations submitted for this specific RFQ.</p>
          </div>
          <DataTable 
            data={allQuotesForRfq.map(q => {
              const qAny = q as any;
              const neg = qAny.negotiations?.[0];
              const finalRate = neg?.finalQuote || neg?.currentQuote || q.quoted_rate;
              return {
                id: q.id,
                broker: qAny.broker?.companyName || qAny.broker?.company_name || qAny.broker?.name || q.broker_name || q.broker_id,
                rate: `$${finalRate.toFixed(2)} / MT`,
                status: neg?.status || 'FINALIZED'
              };
            })}
            columns={[
              { header: 'Broker Company', accessorKey: 'broker', cell: (item: any) => <span className="font-medium text-slate-900 dark:text-slate-100">{item.broker}</span> },
              { header: 'Final Rate', accessorKey: 'rate', cell: (item: any) => <span className="font-semibold text-slate-700 dark:text-slate-300">{item.rate}</span> },
              { header: 'Status', accessorKey: 'status', cell: (item: any) => <StatusBadge status={item.status} /> }
            ]}
          />
        </div>
      )}

      {/* COMMITTEE DECISION */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden mt-8 print:hidden">
        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">COMMITTEE DECISION</h2>
            <p className="text-sm text-slate-500 mt-1">Review the facts manually before final approval.</p>
          </div>
          <div className="flex items-center gap-3">
             <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Tender Status:</span>
             <StatusBadge status={tender.status} />
          </div>
        </div>
        
        <div className="p-8 bg-white dark:bg-slate-950 flex gap-4 justify-end">
          {tender.status === 'PENDING_APPROVAL' || tender.status === 'UNDER_REVIEW' ? (
            <>
              <Button 
                onClick={() => setShowRejectDialog(true)} 
                disabled={isProcessing}
                variant="outline" 
                className="h-12 px-8 text-[14px] font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
              >
                <XCircle className="w-4 h-4 mr-2" /> REJECT TENDER
              </Button>
              <Button 
                onClick={() => setShowApproveDialog(true)} 
                disabled={isProcessing}
                className="h-12 px-8 text-[14px] font-semibold bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 text-white"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" /> APPROVE TENDER
              </Button>
            </>
          ) : (
            <div className="text-center w-full py-4 text-slate-500 font-medium bg-slate-50 dark:bg-slate-900/50 rounded-lg">
              This tender is currently {tender.status.toLowerCase().replace('_', ' ')}. No further action required.
            </div>
          )}
        </div>
      </div>

      {/* APPROVE DIALOG */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl">Approve Tender?</DialogTitle>
            <DialogDescription>
              You are about to approve the following tender:
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3 text-sm">
            <div className="grid grid-cols-3 gap-4">
              <span className="text-slate-500 font-medium">Tender:</span>
              <span className="col-span-2 font-semibold">{tender.tender_id}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <span className="text-slate-500 font-medium">RFQ:</span>
              <span className="col-span-2 font-semibold">{rfq.rfqId}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <span className="text-slate-500 font-medium">Broker:</span>
              <span className="col-span-2 font-semibold">{brokerName}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <span className="text-slate-500 font-medium">Final Rate:</span>
              <span className="col-span-2 font-semibold text-emerald-600">${currentRate.toFixed(2)} / MT</span>
            </div>
          </div>
          <div className="text-sm text-slate-500 mb-2">
            Once approved, this tender will proceed to the contract and voyage/fixture workflow.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)} disabled={isProcessing}>Cancel</Button>
            <Button onClick={handleConfirmApprove} disabled={isProcessing} className="bg-blue-600 text-white hover:bg-blue-700">
              {isProcessing ? 'Approving...' : 'Approve Tender'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* REJECT DIALOG */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl text-red-600">Reject Tender?</DialogTitle>
            <DialogDescription>
              You are about to reject the following tender:
            </DialogDescription>
          </DialogHeader>
          <div className="py-2 space-y-3 text-sm border-b border-slate-100 pb-4">
            <div className="grid grid-cols-3 gap-4">
              <span className="text-slate-500 font-medium">Tender:</span>
              <span className="col-span-2 font-semibold">{tender.tender_id}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <span className="text-slate-500 font-medium">RFQ:</span>
              <span className="col-span-2 font-semibold">{rfq.rfqId}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <span className="text-slate-500 font-medium">Broker:</span>
              <span className="col-span-2 font-semibold">{brokerName}</span>
            </div>
          </div>
          <div className="py-2">
            <label className="text-sm font-medium text-slate-700 mb-2 block">Reason (Optional)</label>
            <Textarea 
              placeholder="Provide a reason for rejection..." 
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="resize-none h-20"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)} disabled={isProcessing}>Cancel</Button>
            <Button onClick={handleConfirmReject} disabled={isProcessing} className="bg-red-600 text-white hover:bg-red-700">
              {isProcessing ? 'Rejecting...' : 'Reject Tender'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SUCCESS DIALOG */}
      <Dialog open={showSuccessDialog} onOpenChange={handleSuccessClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl text-emerald-600">
              <CheckCircle2 className="w-6 h-6" /> Success
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-slate-700">
            Tender {tender.tender_id} has been processed successfully.
            <br/><br/>
            The selected broker can now proceed with the contract and the downstream workflow has been updated.
          </div>
          <DialogFooter>
            <Button onClick={handleSuccessClose} className="bg-emerald-600 hover:bg-emerald-700 text-white">Continue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ERROR DIALOG */}
      <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl text-red-600">
              <XCircle className="w-6 h-6" /> Unable to process tender
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-slate-700">
            {errorMessage}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowErrorDialog(false)} variant="outline">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
