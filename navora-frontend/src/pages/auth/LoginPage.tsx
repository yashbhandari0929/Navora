import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lock, Mail, ArrowRight, ShieldCheck, Key, Building2, Eye, EyeOff } from 'lucide-react';
import loginBg from '@/assets/login-bg.png';
import navoraLogo from '@/assets/navora-logo.png';
import { authApi } from '@/api/authApi';

import { useAuthStore } from '@/store/authStore';
import { Role, User } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  role: z.string({ required_error: 'Please select a role' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'demo@navora.com',
      password: 'password123',
      role: 'PROCUREMENT_HEAD',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    
    try {
      const response = await authApi.login({
        email: data.email,
        password: data.password,
        role: data.role
      });
      
      if (response.success && response.data) {
        const { user, token } = response.data;
        login(user, token);
        
        // Redirect based on role
        switch (user.role) {
          case 'PROCUREMENT_HEAD':
            navigate('/procurement/dashboard');
            break;
          case 'CHARTERING_OFFICER':
            navigate('/chartering/dashboard');
            break;
          case 'SHIPBROKER':
            navigate('/broker/dashboard');
            break;
          case 'TENDER_COMMITTEE':
            navigate('/tender/dashboard');
            break;
          case 'PORT_OPERATIONS':
            navigate('/port/dashboard');
            break;
        }
      }
    } catch (error) {
      console.error('Login failed:', error);
      // Let existing Form/UI handle errors implicitly or could add toast
      alert('Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans relative overflow-hidden bg-[#0F172A]">
      
      {/* Global Background Image & Overlay */}
      <div className="absolute inset-0 bg-cover bg-center z-0" style={{ backgroundImage: `url(${loginBg})` }} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/40 to-[#0F172A]/95 z-0" />
      
      {/* Left side - Hero Panel (Hidden on Mobile) */}
      <div className="hidden lg:flex w-1/2 relative z-10 flex-col justify-between p-12 lg:p-16">
        
        {/* NAVORA Logo & Branding (Top Left) */}
        <div className="flex items-center gap-5">
          <img src={navoraLogo} alt="NAVORA Logo" className="h-[75px] w-auto object-contain brightness-0 invert drop-shadow-lg" />
          <div>
            <span className="text-[42px] font-extrabold text-white tracking-tight leading-none block drop-shadow-md">NAVORA</span>
          </div>
        </div>
        
        {/* Hero Content */}
        <div className="relative z-20 max-w-xl">
          <h1 className="text-[48px] xl:text-[56px] font-extrabold leading-[1.15] mb-6 text-white tracking-tight drop-shadow-lg">
            AI-Powered Freight Forecasting & Vessel Charter Optimization
          </h1>
          <p className="text-[18px] xl:text-[20px] text-slate-300 leading-[1.6] font-medium drop-shadow-md max-w-[90%]">
            Secure enterprise platform for overseas bulk cargo procurement, chartering, tender management and port operations.
          </p>
        </div>

        {/* Trust Indicators */}
        <div className="relative z-20 flex gap-6 mt-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white/5 backdrop-blur-sm flex items-center justify-center border border-white/10">
              <ShieldCheck className="h-5 w-5 text-[#3B82F6]" />
            </div>
            <p className="text-[14px] font-semibold text-slate-200">Secure Gateway</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white/5 backdrop-blur-sm flex items-center justify-center border border-white/10">
              <Key className="h-5 w-5 text-[#3B82F6]" />
            </div>
            <p className="text-[14px] font-semibold text-slate-200">JWT Auth</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white/5 backdrop-blur-sm flex items-center justify-center border border-white/10">
              <Building2 className="h-5 w-5 text-[#3B82F6]" />
            </div>
            <p className="text-[14px] font-semibold text-slate-200">Enterprise Access</p>
          </div>
        </div>
      </div>

      {/* Right side - Authentication Panel */}
      <div className="w-full lg:w-1/2 flex flex-col p-6 lg:p-12 relative z-20">
        
        {/* Ministry of Steel Branding (Top Right) */}
        <div className="flex justify-end items-center gap-4 w-full mb-auto pt-2 lg:pt-4 lg:pr-4">
          <div className="text-right">
            <p className="text-[15px] font-bold text-white tracking-wide drop-shadow-md leading-tight">Ministry of Steel</p>
            <p className="text-[13px] text-slate-300 font-medium drop-shadow-md">Government of India</p>
          </div>
          <div className="h-12 w-12 bg-white/5 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 shadow-lg">
            <Building2 className="h-6 w-6 text-white/90" />
          </div>
        </div>
        
        {/* Navy/Charcoal Glassmorphism Login Box */}
        <div className="w-full max-w-[440px] mx-auto bg-[#0F172A]/70 backdrop-blur-2xl p-8 sm:p-10 rounded-[24px] shadow-[0_8px_32px_rgba(0,0,0,0.4)] border border-slate-700/50 my-auto">
          
          <div className="mb-8 text-center sm:text-left">
            <h2 className="text-[32px] font-bold text-white mb-2 tracking-tight drop-shadow-sm">
              Welcome Back
            </h2>
            <p className="text-[15px] text-slate-300 font-medium">
              Sign in to access your NAVORA workspace.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-[13px] font-semibold text-slate-200 uppercase tracking-wider drop-shadow-sm">Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-[52px] bg-slate-900/50 border-slate-700/50 rounded-[12px] text-[15px] text-white focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 focus:ring-offset-0 transition-all hover:bg-slate-800/50">
                          <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="rounded-[12px] border-slate-700 bg-slate-900 text-white shadow-2xl">
                        <SelectItem value="PROCUREMENT_HEAD" className="text-[14px] py-3 focus:bg-slate-800 focus:text-white cursor-pointer">Procurement Head</SelectItem>
                        <SelectItem value="CHARTERING_OFFICER" className="text-[14px] py-3 focus:bg-slate-800 focus:text-white cursor-pointer">Chartering & Shipping Officer</SelectItem>
                        <SelectItem value="SHIPBROKER" className="text-[14px] py-3 focus:bg-slate-800 focus:text-white cursor-pointer">Shipbroker</SelectItem>
                        <SelectItem value="TENDER_COMMITTEE" className="text-[14px] py-3 focus:bg-slate-800 focus:text-white cursor-pointer">Tender Committee</SelectItem>
                        <SelectItem value="PORT_OPERATIONS" className="text-[14px] py-3 focus:bg-slate-800 focus:text-white cursor-pointer">Port Operations Specialist</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[12px] text-red-400 drop-shadow-sm" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-[13px] font-semibold text-slate-200 uppercase tracking-wider drop-shadow-sm">Official Email</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <Input 
                          placeholder="name@gov.in" 
                          className="pl-12 h-[52px] bg-slate-900/50 border-slate-700/50 text-white placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50 focus-visible:ring-offset-0 rounded-[12px] text-[15px] transition-all hover:bg-slate-800/50" 
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[12px] text-red-400 drop-shadow-sm" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-[13px] font-semibold text-slate-200 uppercase tracking-wider drop-shadow-sm">Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <Input 
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••" 
                          className="pl-12 pr-12 h-[52px] bg-slate-900/50 border-slate-700/50 text-white placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50 focus-visible:ring-offset-0 rounded-[12px] text-[15px] transition-all hover:bg-slate-800/50" 
                          {...field} 
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-[12px] text-red-400 drop-shadow-sm" />
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-between mt-6">
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input type="checkbox" className="peer appearance-none h-4 w-4 border border-slate-600 bg-slate-900/50 rounded-[4px] checked:bg-[#2563EB] checked:border-[#2563EB] transition-colors cursor-pointer" />
                    <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className="text-[14px] font-medium text-slate-300 group-hover:text-white transition-colors">Remember Me</span>
                </label>
                <a href="#" className="text-[14px] font-medium text-blue-400 hover:text-blue-300 transition-colors">
                  Forgot Password?
                </a>
              </div>

              <Button 
                type="submit" 
                className="w-full h-[52px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-[12px] text-[15px] font-semibold transition-all shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] hover:-translate-y-[1px] mt-4" 
                disabled={isLoading}
              >
                {isLoading ? 'Authenticating...' : (
                  <span className="flex items-center justify-center gap-2">
                    Sign In <ArrowRight className="h-5 w-5" />
                  </span>
                )}
              </Button>
            </form>
          </Form>
        </div>

        {/* Spacer for flex-col balance (pushes the login box to perfect center) */}
        <div className="mt-auto hidden lg:block"></div>

        {/* Mobile Trust Indicators */}
        <div className="lg:hidden flex flex-wrap justify-center gap-6 mt-12 text-center px-4">
          <div className="flex flex-col items-center gap-2 bg-slate-900/50 backdrop-blur-md px-4 py-3 rounded-xl border border-white/10">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
            <span className="text-[12px] font-medium text-slate-200">Secure Gateway</span>
          </div>
          <div className="flex flex-col items-center gap-2 bg-slate-900/50 backdrop-blur-md px-4 py-3 rounded-xl border border-white/10">
            <Key className="h-6 w-6 text-blue-400" />
            <span className="text-[12px] font-medium text-slate-200">JWT Auth</span>
          </div>
          <div className="flex flex-col items-center gap-2 bg-slate-900/50 backdrop-blur-md px-4 py-3 rounded-xl border border-white/10">
            <Building2 className="h-6 w-6 text-blue-400" />
            <span className="text-[12px] font-medium text-slate-200">Enterprise Access</span>
          </div>
        </div>

      </div>
    </div>
  );
};
