import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Sparkles, CheckCircle2 } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import type { CropListing } from '@/types/domain';

const SUPPORTED_CROPS = [
  'Paddy (Sona Masoori)',
  'Sharbati Wheat',
  'Tomato (Hybrid)',
  'Red Onion',
  'Cotton (Long Staple)',
  'Sugarcane',
  'Potato',
  'Maize',
  'Arecanut',
  'Tur Dal (Pigeon Pea)',
];

export function CreateCropListingPage() {
  const { currentUser, createListing } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [cropName, setCropName] = useState('Paddy (Sona Masoori)');
  const [variety, setVariety] = useState('BPT-5204');
  const [category, setCategory] = useState<CropListing['category']>('Grains');
  const [quantityQuintals, setQuantityQuintals] = useState('30');
  const [minAcceptablePrice, setMinAcceptablePrice] = useState('2850');
  const [qualityGrade, setQualityGrade] = useState<'A' | 'B' | 'C'>('A');
  const [harvestDate, setHarvestDate] = useState('2026-11-28');
  const [location, setLocation] = useState(currentUser?.location || 'Shivamogga');
  const [district, setDistrict] = useState(currentUser?.district || 'Shivamogga');
  const [state, setState] = useState(currentUser?.state || 'Karnataka');
  const [description, setDescription] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createListing({
      cropName,
      variety,
      category,
      quantityQuintals: Number(quantityQuintals),
      minAcceptablePrice: Number(minAcceptablePrice),
      qualityGrade,
      harvestDate,
      location,
      district,
      state,
      description,
      imageUrls: previewUrl ? [previewUrl] : undefined,
    });

    if (!res.ok) {
      toast({ title: 'Validation Error', description: res.message, variant: 'error' });
      return;
    }

    toast({ title: 'Listing Live!', description: res.message, variant: 'success' });
    navigate('/farmer/listings');
  };

  return (
    <PortalLayout allowedRole="farmer">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Badge variant="default">Zero Listing Fee • +150 Loyalty Points</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-[#17231B]">
            Create New Crop Listing
          </h1>
          <p className="text-xs text-[#55695C]">
            Publish your harvest directly to verified buyers. Set your minimum acceptable floor price.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Harvest & Auction Specifications</CardTitle>
            <CardDescription>
              Buyers compete upward from your minimum acceptable price.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Crop Name *</label>
                <SelectInput value={cropName} onChange={(e) => setCropName(e.target.value)}>
                  {SUPPORTED_CROPS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </SelectInput>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Category *</label>
                <SelectInput
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CropListing['category'])}
                >
                  <option value="Grains">Grains</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Pulses">Pulses</option>
                  <option value="Spices">Spices</option>
                  <option value="Oilseeds">Oilseeds</option>
                  <option value="Cash Crops">Cash Crops</option>
                </SelectInput>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Variety / Cultivar</label>
                <Input value={variety} onChange={(e) => setVariety(e.target.value)} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Quality Grade *</label>
                <SelectInput
                  value={qualityGrade}
                  onChange={(e) => setQualityGrade(e.target.value as 'A' | 'B' | 'C')}
                >
                  <option value="A">Grade A (Premium)</option>
                  <option value="B">Grade B (Standard)</option>
                  <option value="C">Grade C (Fair Average)</option>
                </SelectInput>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Quantity (Quintals) *</label>
                <Input
                  type="number"
                  min="1"
                  step="0.5"
                  value={quantityQuintals}
                  onChange={(e) => setQuantityQuintals(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Minimum Acceptable Price (₹/qtl) *</label>
                <Input
                  type="number"
                  min="100"
                  step="10"
                  value={minAcceptablePrice}
                  onChange={(e) => setMinAcceptablePrice(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Harvest Date *</label>
                <Input
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Farm / Pickup Location *</label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">District *</label>
                <Input value={district} onChange={(e) => setDistrict(e.target.value)} required />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">State *</label>
                <Input value={state} onChange={(e) => setState(e.target.value)} required />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold">Crop Photo Upload (Optional)</label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#B7D5BF] bg-[#F8FAF7] p-4 text-xs font-medium text-[#14532D] hover:bg-[#DCFCE7]/40">
                  <Upload className="h-4 w-4 text-[#16A34A]" />
                  <span>{previewUrl ? 'Change crop photo' : 'Upload produce photograph'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Crop preview"
                    className="mt-2 h-36 w-full rounded-lg object-cover border border-[#DCE6DF]"
                  />
                )}
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold">
                  Moisture, Packaging & Delivery Preferences
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Sun-dried 12.5% moisture, packed in 50 kg bags, farm-gate loading access available..."
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-1.5 text-xs text-[#14532D]">
                  <Sparkles className="h-4 w-4 text-[#16A34A]" />
                  <span>Total minimum lot value: ₹{(Number(quantityQuintals || 0) * Number(minAcceptablePrice || 0)).toLocaleString('en-IN')}</span>
                </div>
                <Button type="submit" size="lg">
                  <CheckCircle2 className="h-4 w-4" />
                  Publish to Live Marketplace
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
