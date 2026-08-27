import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Upload, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';

const quotationSchema = z.object({
  vesselName: z.string().min(1, 'Vessel name is required'),
  imo: z.string().min(7, 'Valid IMO required'),
  dwt: z.string().min(1, 'DWT required'),
  loa: z.string().min(1, 'LOA required'),
  draft: z.string().min(1, 'Draft required'),
  eta: z.string().min(1, 'ETA required'),
  laycanWindow: z.string().min(1, 'Laycan Window required'),
  paymentTerms: z.string().min(1, 'Payment terms required'),
  freightRate: z.coerce.number().positive('Freight Rate must be positive'),
  demurrageRate: z.coerce.number().positive('Demurrage Rate must be positive'),
  detentionValue: z.coerce.number().positive('Detention Value must be positive'),
  dispatchRate: z.coerce.number().positive('Dispatch Rate must be positive'),
});

type QuotationFormValues = z.infer<typeof quotationSchema>;

export const SubmitQuotation = () => {
  const [submitted, setSubmitted] = useState(false);
  const [createdNegotiationId, setCreatedNegotiationId] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { submitQuotation, validateQuotation, rfqs, brokerQuotations, brokers } = useAppStore();
  
  const rfqId = location.state?.rfqId;
  const rfq = rfqs.find(r => r.id === rfqId);

  const form = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationSchema),
    defaultValues: {
      vesselName: '',
      imo: '',
      dwt: '',
      loa: '',
      draft: '',
      eta: '',
      laycanWindow: '',
      paymentTerms: '95% within 3 days of signing B/L, 5% on settlement',
      freightRate: 0,
      demurrageRate: 0,
      detentionValue: 0,
      dispatchRate: 0,
    },
  });

  const onSubmit = async (values: QuotationFormValues) => {
    if (!user || !rfq) return;
    let response;
    try {
      response = await (submitQuotation as any)({
        rfq_id: rfq.id,
        vessel_name: values.vesselName,
        imo_number: values.imo,
        dwt: Number(values.dwt),
        loa: Number(values.loa),
        draft: Number(values.draft),
        quoted_rate: values.freightRate,
        currency: 'USD',
        quoted_amount: values.freightRate * rfq.cargo_quantity,
        laycan_start: new Date(values.eta).toISOString(),
        laycan_end: new Date(new Date(values.eta).getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        validity: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        notes: values.paymentTerms + (values.laycanWindow ? ` | Laycan: ${values.laycanWindow}` : ''),
        detention_value: values.detentionValue,
        demurrage_rate: values.demurrageRate,
        dispatch_rate: values.dispatchRate,
      }, user);
      
      if (response && response.negotiation) {
        setCreatedNegotiationId(response.negotiation.id);
      }
    } catch (e) {
      console.error(e);
    }

    // Run auto-validation immediately
    const myBroker = brokers.find(b => b.email === user.email);
    const quote = brokerQuotations.find(q => q.rfq_id === rfq.id && q.broker_id === myBroker?.id);
    
    if (quote) {
      // Validation logic based on DWT and Draft
      const isDraftValid = Number(values.draft) <= 15;
      const isDwtValid = Number(values.dwt) >= rfq.cargo_quantity;
      
      if (isDraftValid && isDwtValid) {
        await validateQuotation(quote.id, 'VALIDATED', user);
      } else {
        await validateQuotation(quote.id, 'REJECTED', user);
      }
    }

    setSubmitted(true);
  };

  if (!rfq) {
    return (
      <div className="p-8 text-center text-slate-500">
        No RFQ selected. Please select an RFQ from the Active RFQs page.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader 
        title="Submit Quotation" 
        description={`Provide vessel details and freight rate for ${rfq.rfq_id} (${rfq.commodity}).`}
        breadcrumbs={[{ label: 'Broker' }, { label: 'Active RFQs' }, { label: 'Submit Quote' }]}
      />

      <Card className="shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/50 p-6">
          <CardTitle className="text-[18px]">Vessel & Commercial Details</CardTitle>
          <CardDescription>All fields are mandatory for committee evaluation.</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {submitted ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-[20px] font-semibold text-slate-900 dark:text-white mb-2">Quotation Submitted Successfully</h3>
              <p className="text-[14px] text-slate-500 max-w-md font-medium">Your offer has been submitted. The negotiation workspace is now open for further discussion.</p>
              <Button 
                className="mt-6 h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium" 
                onClick={() => createdNegotiationId ? navigate(`/broker/negotiations/${createdNegotiationId}`) : navigate('/broker/dashboard')}
              >
                Open Negotiation Workspace
              </Button>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                {/* Vessel Details Section */}
                <div>
                  <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">Vessel Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="vesselName" render={({ field }) => (
                      <FormItem><FormLabel className="text-[13px] font-medium">Vessel Name</FormLabel><FormControl><Input placeholder="e.g. MV Ocean Giant" className="h-11" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="imo" render={({ field }) => (
                      <FormItem><FormLabel className="text-[13px] font-medium">IMO Number</FormLabel><FormControl><Input placeholder="e.g. 9123456" className="h-11" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="dwt" render={({ field }) => (
                      <FormItem><FormLabel className="text-[13px] font-medium">DWT (MT)</FormLabel><FormControl><Input type="number" className="h-11" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="loa" render={({ field }) => (
                      <FormItem><FormLabel className="text-[13px] font-medium">LOA (m)</FormLabel><FormControl><Input type="number" className="h-11" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="draft" render={({ field }) => (
                      <FormItem><FormLabel className="text-[13px] font-medium">Draft (m)</FormLabel><FormControl><Input type="number" step="0.1" className="h-11" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800" />

                {/* Commercial Details Section */}
                <div>
                  <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">Commercial Terms</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="eta" render={({ field }) => (
                      <FormItem><FormLabel className="text-[13px] font-medium">ETA at Load Port</FormLabel><FormControl><Input type="date" className="h-11" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="laycanWindow" render={({ field }) => (
                      <FormItem><FormLabel className="text-[13px] font-medium">Laycan Window</FormLabel><FormControl><Input placeholder="e.g. Oct 15 - Oct 25" className="h-11" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="paymentTerms" render={({ field }) => (
                      <FormItem className="md:col-span-2"><FormLabel className="text-[13px] font-medium">Payment Terms</FormLabel><FormControl><Input className="h-11" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    
                    <FormField control={form.control} name="freightRate" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[13px] font-medium">Freight Rate (USD / MT)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-3 text-slate-400 font-medium">$</span>
                            <Input type="number" step="0.01" className="pl-7 h-11" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="demurrageRate" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[13px] font-medium">Demurrage Rate (USD / Day)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-3 text-slate-400 font-medium">$</span>
                            <Input type="number" step="0.01" className="pl-7 h-11" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="detentionValue" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[13px] font-medium">Detention Value (USD / Day)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-3 text-slate-400 font-medium">$</span>
                            <Input type="number" step="0.01" className="pl-7 h-11 border-blue-200 focus-visible:ring-blue-500" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="dispatchRate" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[13px] font-medium">Dispatch Rate (USD / Day)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-3 text-slate-400 font-medium">$</span>
                            <Input type="number" step="0.01" className="pl-7 h-11" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-200 cursor-pointer group">
                  <Upload className="h-8 w-8 text-slate-400 group-hover:text-blue-500 transition-200 mb-3" />
                  <p className="text-[14px] font-semibold text-slate-700 dark:text-slate-300">Upload Q88 & related documents</p>
                  <p className="text-[12px] text-slate-500 mt-1 mb-4">PDF up to 10MB</p>
                  <Button type="button" variant="outline" size="sm" className="h-9">Select File</Button>
                </div>

                <div className="flex justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <Button type="button" variant="outline" className="h-11 px-6 font-medium" onClick={() => form.reset()}>Cancel</Button>
                  <Button type="submit" className="h-11 px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-200 shadow-md shadow-blue-500/20">Submit Quotation</Button>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
