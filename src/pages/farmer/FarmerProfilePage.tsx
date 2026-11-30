import React, { useState } from 'react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TrustVerificationCard } from '@/components/shared/TrustVerificationCard';
import { SCHEDULED_LANGUAGES } from '@/i18n/languages';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';

export function FarmerProfilePage() {
  const { currentUser, transactions, reviews, language, setLanguage, updateProfile } = useApp();
  const { toast } = useToast();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [district, setDistrict] = useState(currentUser?.district || '');
  const [state, setState] = useState(currentUser?.state || '');
  const [farmSize, setFarmSize] = useState(String(currentUser?.farmSizeAcres || 0));
  const [crops, setCrops] = useState((currentUser?.primaryCrops || []).join(', '));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName,
      phone,
      location,
      district,
      state,
      farmSizeAcres: Number(farmSize || 0),
      primaryCrops: crops.split(',').map((s) => s.trim()).filter(Boolean),
    });
    toast({ title: 'Farmer Profile Saved', variant: 'success' });
  };

  if (!currentUser) return null;

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17231B]">
            Farmer Profile & Trust Settings
          </h1>
          <p className="text-xs text-[#55695C]">
            Free farmer membership • Manage farm location, crops, preferred language, and trust indicators.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">Digital Farm Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold">Full Name</label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold">Mobile Number</label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold">Village / Taluk</label>
                  <Input value={location} onChange={(e) => setLocation(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold">District</label>
                  <Input value={district} onChange={(e) => setDistrict(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold">State</label>
                  <Input value={state} onChange={(e) => setState(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold">Farm Size (Acres)</label>
                  <Input type="number" step="0.5" value={farmSize} onChange={(e) => setFarmSize(e.target.value)} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold">Preferred Language</label>
                  <SelectInput value={language} onChange={(e) => setLanguage(e.target.value)}>
                    {SCHEDULED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name} ({l.nativeName})
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold">Primary Crops</label>
                  <Input value={crops} onChange={(e) => setCrops(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit">Save Profile Changes</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-5">
            <TrustVerificationCard
              profile={currentUser}
              transactions={transactions}
              reviews={reviews}
            />
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
