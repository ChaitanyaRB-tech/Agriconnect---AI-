import { useState } from 'react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TrustVerificationCard } from '@/components/shared/TrustVerificationCard';
import { SCHEDULED_LANGUAGES } from '@/i18n/languages';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';

export function BuyerProfilePage() {
  const { currentUser, transactions, reviews, updateProfile, setLanguage } = useApp();
  const { toast } = useToast();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [businessName, setBusinessName] = useState(currentUser?.businessName || '');
  const [gstNumber, setGstNumber] = useState(currentUser?.gstNumber || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [district, setDistrict] = useState(currentUser?.district || '');
  const [stateName, setStateName] = useState(currentUser?.state || '');
  const [preferredLanguage, setPreferredLanguage] = useState(
    currentUser?.preferredLanguage || 'en'
  );
  const [categories, setCategories] = useState((currentUser?.primaryCrops || []).join(', '));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName,
      businessName,
      gstNumber,
      phone,
      location,
      district,
      state: stateName,
      preferredLanguage,
      primaryCrops: categories
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
    });
    setLanguage(preferredLanguage);
    toast({ title: 'Buyer Profile Updated', variant: 'success' });
  };

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17231B]">
            Buyer & Business Profile
          </h1>
          <p className="text-sm text-[#55695C]">
            Maintain your business identity, purchasing categories, and transparent platform trust metrics.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">Organization Details</CardTitle>
              <CardDescription>
                Visible to farmers when evaluating your competing bids.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold">Contact Full Name</label>
                    <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Company / Trade Name</label>
                    <Input
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold">Mobile Number</label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">GSTIN (Optional)</label>
                    <Input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold">Address / Hub</label>
                    <Input value={location} onChange={(e) => setLocation(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">District</label>
                    <Input value={district} onChange={(e) => setDistrict(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">State</label>
                    <Input value={stateName} onChange={(e) => setStateName(e.target.value)} />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold">Preferred Purchasing Categories</label>
                    <Input
                      value={categories}
                      onChange={(e) => setCategories(e.target.value)}
                      placeholder="Onion, Paddy, Cotton..."
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Preferred Language</label>
                    <SelectInput
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                    >
                      {SCHEDULED_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name} ({l.nativeName})
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                </div>
                <Button type="submit">Save Buyer Profile</Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-5">
            {currentUser && (
              <TrustVerificationCard
                profile={currentUser}
                transactions={transactions}
                reviews={reviews}
              />
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
