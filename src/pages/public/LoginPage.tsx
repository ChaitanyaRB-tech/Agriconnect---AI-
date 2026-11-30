import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  Wheat,
  ShoppingBag,
  KeyRound,
  Smartphone,
  Sprout,
  Eye,
  EyeOff,
  ArrowRight,
  Bot,
  Mic,
  Globe,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import type { UserRole } from '@/types/domain';

const DEMO_ACCOUNTS = [
  {
    role: 'farmer' as UserRole,
    name: 'Ramesh Gowda',
    email: 'ramesh.farmer@agriconnect.demo',
    location: 'Shivamogga, Karnataka',
    crops: 'Paddy • Tomato • Arecanut',
    icon: Wheat,
    variant: 'forest' as const,
    color: '#14532D',
    bg: '#DCFCE7',
    label: 'Farmer Portal',
    desc: '1,450 reward pts • 6.5 acres',
  },
  {
    role: 'buyer' as UserRole,
    name: 'Vikram Deshmukh',
    email: 'vikram.buyer@agriconnect.demo',
    location: 'Pune, Maharashtra',
    crops: 'Sahyadri Agro Exports Ltd',
    icon: ShoppingBag,
    variant: 'default' as const,
    color: '#16A34A',
    bg: '#F0FDF4',
    label: 'Buyer Terminal',
    desc: 'Wholesale buyer • Prepaid wallet',
  },
  {
    role: 'admin' as UserRole,
    name: 'Ananya Rao',
    email: 'admin@agriconnect.demo',
    location: 'Bengaluru, Karnataka',
    crops: 'Platform Governance',
    icon: ShieldCheck,
    variant: 'outline' as const,
    color: '#374151',
    bg: '#F9FAFB',
    label: 'Admin Console',
    desc: 'Full audit & moderation access',
  },
];

const FEATURES = [
  { icon: Bot, text: 'AI Copilot with 8 specialized agricultural agents' },
  { icon: Mic, text: 'Voice assistant in English, Kannada & Hindi' },
  { icon: Globe, text: 'All 22 constitutionally scheduled Indian languages' },
  { icon: Wheat, text: 'Live stock-market style competitive crop bidding' },
];

export function LoginPage() {
  const { loginWithCredentials, loginWithRoleDemo } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextUrl = params.get('next');

  const [identifier, setIdentifier] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const routeForRole = (role: UserRole) => {
    if (nextUrl && nextUrl.startsWith(`/${role}`)) return nextUrl;
    return `/${role}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const res = loginWithCredentials(identifier);
      setLoading(false);
      if (!res.ok) {
        toast({ title: 'Sign In Failed', description: res.message, variant: 'error' });
        return;
      }
      const profile = res.data as { role: UserRole; fullName: string };
      toast({ title: `Welcome back, ${profile.fullName}!`, variant: 'success' });
      navigate(routeForRole(profile.role));
    }, 500);
  };

  const handleDemo = (role: UserRole) => {
    const profile = loginWithRoleDemo(role);
    toast({
      title: `Demo Access Granted`,
      description: `Signed in as ${profile.fullName}`,
      variant: 'success',
    });
    navigate(routeForRole(role));
  };

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-5xl">

          {/* Page heading */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14532D] shadow-lg">
              <Sprout className="h-8 w-8 text-white" />
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#17231B]">
              Sign in to AgriConnect AI
            </h1>
            <p className="mt-2 text-sm text-[#55695C]">
              India's Intelligent Farmer-to-Market Trading Ecosystem. Free for farmers, always.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">

            {/* Left — Sign In Form */}
            <div className="lg:col-span-5">
              <Card className="shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="default">Secure OTP Login</Badge>
                    <Badge variant="outline">Email Login</Badge>
                  </div>
                  <CardTitle className="text-lg">Sign In to Your Portal</CardTitle>
                  <CardDescription>
                    Enter your registered mobile or email. For the hackathon demo, use any email below.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#17231B]">
                        Mobile Number or Email Address
                      </label>
                      <div className="relative">
                        <Smartphone className="absolute left-3 top-3 h-4 w-4 text-[#6B7F72]" />
                        <Input
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="ramesh.farmer@agriconnect.demo"
                          className="pl-9"
                          required
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#17231B]">
                        Password / OTP
                      </label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-3 h-4 w-4 text-[#6B7F72]" />
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          defaultValue="demo123"
                          placeholder="Enter password or OTP"
                          className="pl-9 pr-9"
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-[#6B7F72] hover:text-[#17231B]"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {otpSent && (
                      <div className="rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/40 p-3.5 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#14532D]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Demo OTP sent — Sandbox code: 123456
                        </div>
                        <Input
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          maxLength={6}
                          placeholder="Enter 6-digit OTP"
                        />
                      </div>
                    )}

                    <div className="flex gap-2">
                      {!otpSent && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setOtpSent(true);
                            toast({
                              title: 'Demo OTP Sent',
                              description: 'Use sandbox code 123456 to continue.',
                              variant: 'info',
                            });
                          }}
                          className="shrink-0"
                        >
                          Send OTP
                        </Button>
                      )}
                      <Button type="submit" className="flex-1 gap-2" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                        {!loading && <ArrowRight className="h-4 w-4" />}
                      </Button>
                    </div>
                  </form>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 border-t border-[#E2EBE4]" />
                      <span className="text-xs text-[#8AA091]">or</span>
                      <div className="flex-1 border-t border-[#E2EBE4]" />
                    </div>
                    <p className="text-center text-xs text-[#55695C]">
                      New to AgriConnect AI?{' '}
                      <Link to="/register" className="font-semibold text-[#16A34A] hover:underline">
                        Register Free →
                      </Link>
                    </p>
                  </div>

                  {/* Platform features */}
                  <div className="mt-5 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-3.5 space-y-2">
                    {FEATURES.map(({ icon: Icon, text }) => (
                      <div key={text} className="flex items-start gap-2 text-xs text-[#4C6053]">
                        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                        {text}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right — 1-Click Demo Cards */}
            <div className="lg:col-span-7">
              <div className="mb-4 flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#16A34A]" />
                <h2 className="font-display text-base font-bold text-[#17231B]">
                  1-Click Hackathon Demo Portals
                </h2>
                <Badge variant="amber">No password needed</Badge>
              </div>
              <p className="mb-4 text-xs text-[#55695C]">
                Open Farmer in Tab 1 and Buyer in Tab 2 to test live cross-tab bidding synchronization.
              </p>

              <div className="space-y-3">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  return (
                    <div
                      key={acc.role}
                      className="group flex items-center gap-4 rounded-2xl border border-[#E2EBE4] p-4 transition-all hover:border-[#16A34A]/40 hover:shadow-md cursor-pointer"
                      style={{ backgroundColor: acc.bg }}
                      onClick={() => handleDemo(acc.role)}
                    >
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: acc.color }}
                      >
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-display font-bold text-[#17231B]">{acc.name}</p>
                          <Badge variant="outline" className="text-[10px]">
                            {acc.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#5A6E60]">{acc.location} • {acc.desc}</p>
                        <p className="mt-0.5 text-[11px] font-medium" style={{ color: acc.color }}>
                          {acc.crops}
                        </p>
                      </div>
                      <Button
                        variant={acc.variant === 'outline' ? 'outline' : acc.variant}
                        size="sm"
                        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity gap-1"
                      >
                        Enter <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-[#E2EBE4] bg-white p-3.5">
                <p className="text-[11px] text-[#55695C] leading-relaxed">
                  <span className="font-semibold text-[#14532D]">🔒 Platform Security:</span>{' '}
                  Demo mutations persist in browser localStorage and sync across open tabs via{' '}
                  <code className="rounded bg-[#F1F5F2] px-1 text-[10px]">BroadcastChannel</code>.
                  When Supabase credentials are configured in <code className="rounded bg-[#F1F5F2] px-1 text-[10px]">.env.local</code>,
                  all state uses live PostgreSQL with atomic RPC bid acceptance, RLS, and Realtime subscriptions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
