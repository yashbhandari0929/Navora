import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lock, Mail, ArrowRight, ShieldCheck, Key, Building2, Eye, EyeOff, User } from 'lucide-react';
import loginBg from '@/assets/login-bg.png';
import navoraLogo from '@/assets/navora-logo.png';
import { authApi } from '@/api/authApi';

import { useAuthStore } from '@/store/authStore';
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

        switch (user.role) {
          case 'PROCUREMENT_HEAD': navigate('/procurement/dashboard'); break;
          case 'CHARTERING_OFFICER': navigate('/chartering/dashboard'); break;
          case 'SHIPBROKER': navigate('/broker/dashboard'); break;
          case 'TENDER_COMMITTEE': navigate('/tender/dashboard'); break;
          case 'PORT_OPERATIONS': navigate('/port/dashboard'); break;
        }
      }
    } catch (error) {
      console.error('Login failed:', error);
      alert('Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col lg:flex-row font-sans relative overflow-hidden bg-[#0A0F1C]">

      {/* 1. FULL-SCREEN BACKGROUND */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: `url(${loginBg})` }}
      />
      {/* Lighter overlays to keep background crisp and clear */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#040A1A] via-[#040A1A]/10 to-[#040A1A]/95 z-0" />
      <div className="absolute inset-0 bg-black/10 z-0" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#040A1A]/70 via-transparent to-[#040A1A]/70 z-0" />

      {/* Left side - Hero Panel */}
      <div className="w-full lg:w-[55%] relative z-20 flex flex-col px-[56px] py-[32px] h-screen">

        {/* 2. NAVORA TOP-LEFT BRANDING (Moved inside flex flow to align perfectly with right side) */}
        <div className="flex items-center gap-4 w-full mb-auto">
          <img src={navoraLogo} alt="NAVORA Logo" className="h-[54px] w-auto object-contain brightness-0 invert drop-shadow-md" />
          <div>
            <span className="text-[44px] font-[800] text-white tracking-tight leading-none drop-shadow-md font-sans">
              NAVORA
            </span>
          </div>
        </div>

        {/* HERO CONTENT WRAPPER */}
        <div className="my-auto">
          {/* 4. HERO SECTION */}
          <div className="max-w-[700px]">
            <h1 className="text-[42px] md:text-[56px] font-[800] leading-[1.12] mb-6 text-white tracking-tight drop-shadow-lg">
              AI-Powered Freight <br />
              <span className="text-[#38BDF8]">Forecasting</span> & Vessel <br />
              Charter Optimization
            </h1>

            {/* 5. DESCRIPTION */}
            <div className="flex gap-5 mb-10 max-w-[620px] items-stretch">
              <div className="w-[6px] bg-[#38BDF8] rounded-full shrink-0" />
              <p className="text-[20px] text-slate-200 leading-[1.5] font-[500] drop-shadow-md py-1">
                Secure enterprise platform for overseas bulk cargo procurement, chartering, tender management and port operations.
              </p>
            </div>
          </div>

          {/* 6. FEATURE PILLS */}
          <div className="flex flex-wrap gap-4 mt-2">
            <div className="h-[48px] px-5 rounded-full bg-[#0F172A]/30 backdrop-blur-md border border-[#38BDF8]/30 flex items-center gap-3 shadow-[0_0_15px_rgba(56,189,248,0.1)] hover:bg-[#0F172A]/50 transition-all cursor-default group">
              <ShieldCheck className="h-[18px] w-[18px] text-[#38BDF8] group-hover:scale-110 transition-transform" />
              <span className="text-[14px] font-[600] text-slate-100 tracking-wide">Secure Gateway</span>
            </div>
            <div className="h-[48px] px-5 rounded-full bg-[#0F172A]/30 backdrop-blur-md border border-[#38BDF8]/30 flex items-center gap-3 shadow-[0_0_15px_rgba(56,189,248,0.1)] hover:bg-[#0F172A]/50 transition-all cursor-default group">
              <Key className="h-[18px] w-[18px] text-[#38BDF8] group-hover:scale-110 transition-transform" />
              <span className="text-[14px] font-[600] text-slate-100 tracking-wide">JWT Auth</span>
            </div>
            <div className="h-[48px] px-5 rounded-full bg-[#0F172A]/30 backdrop-blur-md border border-[#38BDF8]/30 flex items-center gap-3 shadow-[0_0_15px_rgba(56,189,248,0.1)] hover:bg-[#0F172A]/50 transition-all cursor-default group">
              <Building2 className="h-[18px] w-[18px] text-[#38BDF8] group-hover:scale-110 transition-transform" />
              <span className="text-[14px] font-[600] text-slate-100 tracking-wide">Enterprise</span>
            </div>
          </div>
        </div>

        {/* Bottom spacer to balance flex-col just like right side */}
        <div className="hidden lg:block mt-auto pt-10"></div>
      </div>

      {/* Right side - Authentication Panel */}
      <div className="w-full lg:w-[45%] flex flex-col px-6 py-[32px] lg:pr-[80px] relative z-20 h-screen">

        {/* 3. MINISTRY OF STEEL — TOP RIGHT (Moved inside flex flow to prevent overlap) */}
        <div className="hidden lg:flex items-center justify-end gap-4 w-full mb-auto">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
            alt="Emblem of India"
            className="h-[46px] w-auto opacity-90 drop-shadow-md brightness-0 invert"
          />
          <div className="text-left flex flex-col justify-center">
            <p className="text-[15px] font-[700] text-white tracking-wide drop-shadow-md leading-[1.2]">
              Ministry of Steel
            </p>
            <p className="text-[12px] text-slate-300 font-[500] drop-shadow-md">
              Government of India
            </p>
          </div>
        </div>

        {/* Mobile Ministry Branding */}
        <div className="absolute top-6 right-6 z-30 flex lg:hidden items-center gap-3">
          <div className="text-right">
            <p className="text-[14px] font-[700] text-white leading-tight">Ministry of Steel</p>
            <p className="text-[11px] text-slate-300 font-[500]">Govt of India</p>
          </div>
        </div>

        {/* 7. LOGIN CARD */}
        <div className="w-full max-w-[420px] bg-slate-900/40 backdrop-blur-[24px] p-[28px] rounded-[24px] border border-white/20 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] relative overflow-hidden my-auto lg:ml-auto">

          {/* Subtle inner glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.08] to-transparent pointer-events-none rounded-[24px]" />

          <div className="mb-6 relative z-10">
            {/* 8. LOGIN CARD TYPOGRAPHY */}
            <h2 className="text-[32px] font-[800] text-white mb-1.5 tracking-tight drop-shadow-sm">
              Welcome Back
            </h2>
            <p className="text-[15px] text-slate-300 font-[400]">
              Sign in to access your workspace.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 relative z-10">

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-[14.5px] font-[600] text-white drop-shadow-sm">Role</FormLabel>
                    <Select 
                      onValueChange={(val) => {
                        field.onChange(val);
                        // Auto-fill the correct email for the selected role
                        switch(val) {
                          case 'PROCUREMENT_HEAD': form.setValue('email', 'demo@navora.com'); break;
                          case 'CHARTERING_OFFICER': form.setValue('email', 'chartering@navora.com'); break;
                          case 'SHIPBROKER': form.setValue('email', 'global@navora.com'); break;
                          case 'TENDER_COMMITTEE': form.setValue('email', 'committee@navora.com'); break;
                          case 'PORT_OPERATIONS': form.setValue('email', 'port@navora.com'); break;
                        }
                      }} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        {/* 10. ROLE DROPDOWN */}
                        <div className="relative group">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[16px] w-[16px] text-slate-400 group-focus-within:text-[#38BDF8] z-10 pointer-events-none" />
                          <SelectTrigger className="pl-10 h-[46px] bg-[#0A101D]/60 border-white/10 rounded-[10px] text-[14px] text-white focus:ring-1 focus:ring-[#38BDF8]/50 focus:border-[#38BDF8]/50 focus:ring-offset-0 transition-all hover:bg-[#0A101D]/80 shadow-inner">
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                        </div>
                      </FormControl>
                      <SelectContent className="rounded-[12px] border-slate-700/50 bg-[#0A101D] text-white shadow-2xl backdrop-blur-xl">
                        <SelectItem value="PROCUREMENT_HEAD" className="text-[14px] py-3 focus:bg-slate-800/80 focus:text-white cursor-pointer">Procurement Head</SelectItem>
                        <SelectItem value="CHARTERING_OFFICER" className="text-[14px] py-3 focus:bg-slate-800/80 focus:text-white cursor-pointer">Chartering & Shipping Officer</SelectItem>
                        <SelectItem value="SHIPBROKER" className="text-[14px] py-3 focus:bg-slate-800/80 focus:text-white cursor-pointer">Shipbroker</SelectItem>
                        <SelectItem value="TENDER_COMMITTEE" className="text-[14px] py-3 focus:bg-slate-800/80 focus:text-white cursor-pointer">Tender Committee</SelectItem>
                        <SelectItem value="PORT_OPERATIONS" className="text-[14px] py-3 focus:bg-slate-800/80 focus:text-white cursor-pointer">Port Operations Specialist</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[13px] text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-[14.5px] font-[600] text-white drop-shadow-sm">Official Email</FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[16px] w-[16px] text-slate-400 group-focus-within:text-[#38BDF8] transition-colors" />
                        {/* 9. INPUT FIELDS */}
                        <Input
                          placeholder="demo@navora.com"
                          className="pl-10 h-[46px] bg-[#0A101D]/60 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-[#38BDF8]/50 focus-visible:border-[#38BDF8]/50 focus-visible:ring-offset-0 rounded-[10px] text-[14px] transition-all hover:bg-[#0A101D]/80 shadow-inner"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[13px] text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-[14.5px] font-[600] text-white drop-shadow-sm">Password</FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[16px] w-[16px] text-slate-400 group-focus-within:text-[#38BDF8] transition-colors" />
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="pl-10 pr-10 h-[46px] bg-[#0A101D]/60 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-[#38BDF8]/50 focus-visible:border-[#38BDF8]/50 focus-visible:ring-offset-0 rounded-[10px] text-[14px] transition-all hover:bg-[#0A101D]/80 shadow-inner tracking-widest"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-[16px] w-[16px]" /> : <Eye className="h-[16px] w-[16px]" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-[13px] text-red-400" />
                  </FormItem>
                )}
              />

              {/* 11. REMEMBER ME / FORGOT PASSWORD */}
              <div className="flex items-center justify-between pt-1 pb-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input type="checkbox" className="peer appearance-none h-[14px] w-[14px] border border-slate-500 bg-[#0A101D]/60 rounded-[3px] checked:bg-[#2563EB] checked:border-[#2563EB] transition-all cursor-pointer" />
                    <svg className="absolute w-[8px] h-[8px] text-white opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <span className="text-[13px] font-[500] text-slate-300 group-hover:text-white transition-colors">Remember Me</span>
                </label>
                <button type="button" className="text-[13px] font-[500] text-[#38BDF8] hover:text-[#7DD3FC] transition-colors">
                  Forgot Password?
                </button>
              </div>

              {/* 12. SIGN IN BUTTON */}
              <Button
                type="submit"
                className="w-full h-[46px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-[10px] text-[15px] font-[600] transition-all shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] hover:-translate-y-[1px] mt-2"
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
        {/* Bottom spacer to balance flex-col */}
        <div className="hidden lg:block mt-auto pt-10"></div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center pointer-events-none">
        <div className="flex items-center gap-4 text-white">
          <div className="h-[1px] w-[40px] bg-white/30 hidden sm:block"></div>
          <p className="text-[12px] font-[500] tracking-[0.1em] uppercase drop-shadow-md">
            Smarter Decisions. Stronger Supply Chains.
          </p>
          <div className="h-[1px] w-[40px] bg-white/30 hidden sm:block"></div>
        </div>
      </div>

    </div>
  );
};
