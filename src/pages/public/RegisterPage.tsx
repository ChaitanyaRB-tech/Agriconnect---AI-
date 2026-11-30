import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Sprout, ShoppingBag } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SCHEDULED_LANGUAGES } from '@/i18n/languages';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';

export function RegisterPage() {
  const [params] = useSearchParams();
  const initialRole = params.get('role') === 'buyer' ? 'buyer' : 'farmer';

  const { registerAccount, language } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<'farmer' | 'buyer'>(initialRole);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [district, setDistrict] = useState('Shivamogga');
  const [state, setState] = useState('Karnataka');
  const [preferredLanguage, setPreferredLanguage] = useState(language);
  const [cropsText, setCropsText] = useState('Paddy (Sona Masoori), Tomato');
  const [farmSizeAcres, setFarmSizeAcres] = useState('4');
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerAccount({
      role,
      fullName,
      phone,
      email,
      location,
      district,
      state,
      preferredLanguage,
      primaryCrops: cropsText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      farmSizeAcres: role === 'farmer' ? Number(farmSizeAcres || 0) : undefined,
      businessName: role === 'buyer' ? businessName : undefined,
      gstNumber: role === 'buyer' ? gstNumber : undefined,
    });

    if (!res.ok) {
      toast({ title: 'Registration Error', description: res.message, variant: 'error' });
      return;
    }

    toast({
      title:
        role === 'farmer'
          ? 'Free Farmer Account Created (+250 Loyalty Points)!'
          : 'Buyer Account Activated!',
      description: 'Redirecting to your personalized dashboard.',
      variant: 'success',
    });
    navigate(role === 'farmer' ? '/farmer' : '/buyer');
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="default">100% Free Farmer Onboarding</Badge>
              <span className="text-xs text-[#55695C]">
                Buyer wallet funding is optional until payment
              </span>
            </div>
            <CardTitle className="text-2xl pt-2">Create Your AgriConnect AI Account</CardTitle>
            <CardDescription>
              Join direct crop auctions with transparent bidding, multilingual AI assistance, and trusted settlements.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('farmer')}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                  role === 'farmer'
                    ? 'border-[#16A34A] bg-[#DCFCE7]/60 ring-1 ring-[#16A34A]'
                    : 'border-[#DCE6DF] bg-white hover:bg-[#F8FAF7]'
                }`}
              >
                <Sprout className="h-5 w-5 text-[#14532D] shrink-0" />
                <div>
                  <p className="text-sm font-bold text-[#17231B]">Farmer (Free)</p>
                  <p className="text-[11px] text-[#55695C]">Zero fee + 250 welcome pts</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('buyer')}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                  role === 'buyer'
                    ? 'border-[#16A34A] bg-[#DCFCE7]/60 ring-1 ring-[#16A34A]'
                    : 'border-[#DCE6DF] bg-white hover:bg-[#F8FAF7]'
                }`}
              >
                <ShoppingBag className="h-5 w-5 text-[#14532D] shrink-0" />
                <div>
                  <p className="text-sm font-bold text-[#17231B]">Buyer / Wholesaler</p>
                  <p className="text-[11px] text-[#55695C]">Live bidding & prepaid wallet</p>
                </div>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Full Name *</label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Basavaraj Kulkarni"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Mobile Number *</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98450 11223"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Preferred Language (22 Scheduled)</label>
                <SelectInput
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                >
                  {SCHEDULED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} ({lang.nativeName})
                    </option>
                  ))}
                </SelectInput>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Village / Town / Mandi Hub *</label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Shikaripura Taluk"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">District *</label>
                  <Input
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">State *</label>
                  <Input
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold">Primary Crops (comma separated)</label>
                <Input
                  value={cropsText}
                  onChange={(e) => setCropsText(e.target.value)}
                  placeholder="Paddy, Wheat, Tomato, Onion"
                />
              </div>

              {role === 'farmer' ? (
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold">Farm Size (Acres)</label>
                  <Input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={farmSizeAcres}
                    onChange={(e) => setFarmSizeAcres(e.target.value)}
                  />
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Company / Business Name *</label>
                    <Input
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g., Annapurna Agro Traders"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">GST / Mandi License (Optional)</label>
                    <Input
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      placeholder="29ABCDE1234F1Z5"
                    />
                  </div>
                </>
              )}

              <div className="sm:col-span-2 rounded-lg bg-[#F4FBF6] border border-[#BBF7D0] p-3 text-xs text-[#14532D] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                {role === 'farmer'
                  ? 'Free registration verified. Zero listing fees, zero commission deductions, +250 welcome loyalty points.'
                  : 'Buyer registration is free. Prepaid wallet top-up is optional until you settle a won auction.'}
              </div>

              <div className="sm:col-span-2 flex items-center justify-between gap-3 pt-1">
                <Link to="/login" className="text-xs font-medium text-[#16A34A] hover:underline">
                  Already registered? Sign In
                </Link>
                <Button type="submit" size="lg">
                  Complete {role === 'farmer' ? 'Free Farmer' : 'Buyer'} Registration
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
