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

} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { useState, useEffect } from 'react';

const rfqSchema = z.object({
  prId: z.string().min(1, 'Procurement Request ID is required'),
  commodity: z.string().min(1, 'Commodity is required'),
  quantity: z.string().min(1, 'Quantity is required'),
  originPort: z.string().min(1, 'Origin port is required'),
  destinationPort: z.string().min(1, 'Destination is required'),
  vesselClass: z.string().min(1, 'Vessel class is required'),
  submissionDeadline: z.string().min(1, 'Deadline is required'),
});

export const RFQManagement = () => {
  const { procurementRequests, createRFQ, publishRFQ } = useAppStore();
  const { user } = useAuthStore();
  const [isPublished, setIsPublished] = useState(false);
  
  // Pending requests that need an RFQ
  const pendingRequests = procurementRequests.filter(pr => 
    pr.status === 'SUBMITTED' || pr.status === 'RECEIVED_BY_CHARTERING' || pr.status === 'RFQ_CREATED'
  );

  const form = useForm<z.infer<typeof rfqSchema>>({
    resolver: zodResolver(rfqSchema),
    defaultValues: {
      prId: pendingRequests.length > 0 ? pendingRequests[0].id : '',
      commodity: pendingRequests.length > 0 ? pendingRequests[0].commodity : '',
      quantity: pendingRequests.length > 0 ? pendingRequests[0].cargo_quantity.toString() : '',
      originPort: pendingRequests.length > 0 ? pendingRequests[0].origin_port : '',
      destinationPort: pendingRequests.length > 0 ? pendingRequests[0].destination_port : '',
      vesselClass: 'Handysize',
      submissionDeadline: '',
    },
  });

  // Watch for PR ID change to auto-fill
  const watchPrId = form.watch('prId');
  useEffect(() => {
    if (watchPrId) {
      const pr = procurementRequests.find(p => p.id === watchPrId);
      if (pr) {
        form.setValue('commodity', pr.commodity);
        form.setValue('quantity', pr.cargo_quantity.toString());
        form.setValue('originPort', pr.origin_port);
        form.setValue('destinationPort', pr.destination_port);
      }
    }
  }, [watchPrId, procurementRequests, form]);

  const onSubmit = (values: z.infer<typeof rfqSchema>) => {
    if (!user) return;
    
    // Check if RFQ already exists for this PR (avoid duplicate draft)
    const existingRfq = useAppStore.getState().rfqs.find(r => r.procurement_request_id === values.prId && r.status === 'DRAFT');
    
    if (!existingRfq) {
      createRFQ({
        procurement_request_id: values.prId,
        commodity: values.commodity,
        cargo_quantity: Number(values.quantity),
        origin_port: values.originPort,
        destination_port: values.destinationPort,
        vessel_class: values.vesselClass,
        submission_deadline: values.submissionDeadline,
      }, user);
    }
    
    setTimeout(() => {
      const rfq = useAppStore.getState().rfqs.find(r => r.procurement_request_id === values.prId);
      if (rfq) {
        publishRFQ(rfq.id, user);
        setIsPublished(true);
        setTimeout(() => setIsPublished(false), 3000);
      }
    }, 0);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader 
        title="Create RFQ" 
        description="Generate a Request for Quotation to broadcast to empanelled shipbrokers."
        breadcrumbs={[{ label: 'Chartering' }, { label: 'RFQ Management' }]}
      />

      <Card>
        <CardHeader>
          <CardTitle>RFQ Details</CardTitle>
          <CardDescription>Select a pending Procurement Request to generate an RFQ.</CardDescription>
        </CardHeader>
        <CardContent>
          {isPublished ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-3xl text-emerald-600">✓</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">RFQ Published Successfully</h3>
              <p className="text-slate-500 max-w-md">The RFQ has been broadcasted to all empanelled brokers.</p>
            </div>
          ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <FormField
                  control={form.control}
                  name="prId"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Procurement Request</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select PR..." /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {pendingRequests.map(pr => (
                            <SelectItem key={pr.id} value={pr.id}>{pr.request_id} - {pr.commodity}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="commodity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Commodity</FormLabel>
                      <FormControl><Input {...field} readOnly className="bg-slate-50" /></FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity (MT)</FormLabel>
                      <FormControl><Input type="number" {...field} readOnly className="bg-slate-50" /></FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="originPort"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Origin Port (Load)</FormLabel>
                      <FormControl><Input {...field} readOnly className="bg-slate-50" /></FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="destinationPort"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destination Port (Discharge)</FormLabel>
                      <FormControl><Input {...field} readOnly className="bg-slate-50" /></FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="vesselClass"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vessel Class</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Handysize">Handysize (10k-35k DWT)</SelectItem>
                          <SelectItem value="Supramax">Supramax (50k-60k DWT)</SelectItem>
                          <SelectItem value="Panamax">Panamax (65k-80k DWT)</SelectItem>
                          <SelectItem value="Capesize">Capesize (150k+ DWT)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="submissionDeadline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Submission Deadline</FormLabel>
                      <FormControl><Input type="datetime-local" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="outline">Save Draft</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Publish RFQ</Button>
              </div>
            </form>
          </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
