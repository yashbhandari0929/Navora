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
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';

const formSchema = z.object({
  commodity: z.string().min(1, 'Commodity is required'),
  quantity: z.string().min(1, 'Quantity is required'),
  originPort: z.string().min(1, 'Origin is required'),
  destinationPort: z.string().min(1, 'Destination is required'),
  laycanStart: z.string().min(1, 'Start date is required'),
  laycanEnd: z.string().min(1, 'End date is required'),
  priority: z.string().min(1, 'Priority is required'),
  specialInstructions: z.string().optional(),
});

export const CargoRequirements = () => {
  const [submitted, setSubmitted] = useState(false);
  const { createProcurementRequest, submitProcurementRequest, procurementRequests } = useAppStore();
  const { user } = useAuthStore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      commodity: '',
      quantity: '',
      originPort: '',
      destinationPort: '',
      laycanStart: '',
      laycanEnd: '',
      priority: 'MEDIUM',
      specialInstructions: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) return;
    
    try {
      await createProcurementRequest({
        commodity: values.commodity,
        cargo_quantity: Number(values.quantity),
        unit: 'MT',
        origin_country: 'TBD',
        origin_port: values.originPort,
        destination_port: values.destinationPort,
        required_delivery_date: values.laycanStart,
        procurement_type: 'SPOT',
        request_reason: values.specialInstructions,
      }, user);
      
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        form.reset();
      }, 3000);
    } catch (error) {
      console.error('Failed to submit cargo requirement', error);
      alert('Failed to submit cargo requirement. Please try again.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader 
        title="Generate Cargo Requirement" 
        description="Submit a new procurement request to be converted into an RFQ."
        breadcrumbs={[{ label: 'Procurement' }, { label: 'Cargo Requirements' }]}
      />

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Requirement Details</CardTitle>
          <CardDescription>Enter the specifics of the cargo you need to procure.</CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Request Submitted Successfully</h3>
              <p className="text-slate-500 max-w-md">Your cargo requirement has been forwarded to the Chartering & Shipping team for RFQ generation.</p>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="commodity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commodity</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select commodity" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="IRON_ORE_FINES">Iron Ore Fines</SelectItem>
                            <SelectItem value="COKING_COAL">Coking Coal</SelectItem>
                            <SelectItem value="THERMAL_COAL">Thermal Coal</SelectItem>
                            <SelectItem value="LIMESTONE">Limestone</SelectItem>
                            <SelectItem value="MANGANESE_ORE">Manganese Ore</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity (MT)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="e.g. 150000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="originPort"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Origin Port</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select loading port" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="GLADSTONE">Gladstone, Australia</SelectItem>
                            <SelectItem value="NEWCASTLE">Newcastle, Australia</SelectItem>
                            <SelectItem value="RICHARDS_BAY">Richards Bay, South Africa</SelectItem>
                            <SelectItem value="SALDANHA_BAY">Saldanha Bay, South Africa</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="destinationPort"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Destination Port</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select discharge port" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="PARADIP">Paradip Port, India</SelectItem>
                            <SelectItem value="HALDIA">Haldia Port, India</SelectItem>
                            <SelectItem value="VIZAG">Visakhapatnam Port, India</SelectItem>
                            <SelectItem value="MUNDRA">Mundra Port, India</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select priority level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="LOW">Low</SelectItem>
                            <SelectItem value="MEDIUM">Medium</SelectItem>
                            <SelectItem value="HIGH">High</SelectItem>
                            <SelectItem value="CRITICAL">Critical (Stockout Risk)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="laycanStart"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Window Start</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="laycanEnd"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Window End</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="specialInstructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Special Instructions (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any specific discharge rate requirements, surveyor details, or plant routing..." 
                          className="resize-none" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button type="button" variant="outline" onClick={() => form.reset()}>Cancel</Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">Generate Request</Button>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
