import { useMemo, useState } from 'react';
import { TrendingUp, Info, AlertCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { formatINR } from '@/lib/utils';

export function SmartSellingPage() {
  const { currentUser, listings, bids, marketPrices } = useApp();

  const [crop, setCrop] = useState('Paddy (Sona Masoori)');
  const [quantity, setQuantity] = useState('45');
  const [quality, setQuality] = useState<'A' | 'B' | 'C'>('A');
  const [location, setLocation] = useState(currentUser?.district || 'Shivamogga');
  const [timeline, setTimeline] = useState<'immediate' | '7days' | '21days'>('immediate');

  const qtyNum = Math.max(1, Number(quantity || 1));

  const cropMarkets = useMemo(
    () => marketPrices.filter((m) => m.cropName === crop),
    [crop, marketPrices]
  );

  const matchingBids = useMemo(() => {
    const matchingLotIds = new Set(
      listings.filter((l) => l.cropName === crop && l.status === 'open').map((l) => l.id)
    );
    return bids
      .filter((b) => matchingLotIds.has(b.listingId) && b.status !== 'rejected')
      .sort((a, b) => b.pricePerQuintal - a.pricePerQuintal);
  }, [bids, crop, listings]);

  const bestMandi = useMemo(() => {
    if (cropMarkets.length === 0) return null;
    return [...cropMarkets].sort((a, b) => b.modalPrice - a.modalPrice)[0];
  }, [cropMarkets]);

  const topBidPrice = matchingBids[0]?.pricePerQuintal ?? 0;
  const referenceModal = bestMandi?.modalPrice ?? 0;
  const qualityMultiplier = quality === 'A' ? 1.03 : quality === 'B' ? 1.0 : 0.94;
  const benchmarkUnit = Math.max(topBidPrice, Math.round(referenceModal * qualityMultiplier));
  const estimatedGross = benchmarkUnit * qtyNum;
  const estTransportPerQtl = topBidPrice > 0 ? 0 : Math.round((bestMandi?.distanceKm ?? 45) * 1.1);
  const estimatedTransportTotal = estTransportPerQtl * qtyNum;
  const estimatedNetRevenue = Math.max(0, estimatedGross - estimatedTransportTotal);

  const firstModal = cropMarkets[0]?.modalPrice ?? benchmarkUnit;
  const lastModal = cropMarkets[cropMarkets.length - 1]?.modalPrice ?? benchmarkUnit;
  const trendLabel =
    lastModal > firstModal
      ? 'Mild Upward Momentum (Sample Reference)'
      : lastModal < firstModal
        ? 'Softening Trend (Sample Reference)'
        : 'Stable Range';

  const chartSeries = cropMarkets.map((m) => ({
    date: m.recordedDate.slice(5),
    market: m.marketName.split(' ')[0],
    modal: m.modalPrice,
    max: m.maxPrice,
  }));

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">AI Decision Support</Badge>
            <Badge variant="amber">Sample Agmarknet Reference + Live Platform Bids</Badge>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-[#17231B]">
            Smart Selling Predictor & Market Intelligence
          </h1>
          <p className="text-xs text-[#55695C]">
            Evaluate real platform buyer bids against sample historical mandi series and freight estimates.
          </p>
        </div>

        {/* Inputs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Crop & Selling Parameters</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-5">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Crop</label>
              <SelectInput value={crop} onChange={(e) => setCrop(e.target.value)}>
                <option value="Paddy (Sona Masoori)">Paddy (Sona Masoori)</option>
                <option value="Sharbati Wheat">Sharbati Wheat</option>
                <option value="Tomato (Hybrid)">Tomato (Hybrid)</option>
                <option value="Red Onion">Red Onion</option>
              </SelectInput>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Quantity (Quintals)</label>
              <Input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Quality Grade</label>
              <SelectInput value={quality} onChange={(e) => setQuality(e.target.value as 'A' | 'B' | 'C')}>
                <option value="A">Grade A</option>
                <option value="B">Grade B</option>
                <option value="C">Grade C</option>
              </SelectInput>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Farmer Location</label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Selling Timeline</label>
              <SelectInput
                value={timeline}
                onChange={(e) => setTimeline(e.target.value as 'immediate' | '7days' | '21days')}
              >
                <option value="immediate">Immediate (0–3 days)</option>
                <option value="7days">Short Hold (7 days)</option>
                <option value="21days">Storage Window (21 days)</option>
              </SelectInput>
            </div>
          </CardContent>
        </Card>

        {/* Summary KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[#55695C]">Live Top Buyer Bid (Actual)</p>
              <p className="mt-1 font-display text-xl font-bold text-[#16A34A] tabular-nums">
                {topBidPrice ? `${formatINR(topBidPrice)}/qtl` : 'No active bid'}
              </p>
              <Badge variant="default" className="mt-1 text-[10px]">Actual Platform Data</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[#55695C]">Estimated Gross Value</p>
              <p className="mt-1 font-display text-xl font-bold text-[#17231B] tabular-nums">
                {formatINR(estimatedGross)}
              </p>
              <Badge variant="amber" className="mt-1 text-[10px]">AI Model Estimate</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[#55695C]">Est. Transport Expense</p>
              <p className="mt-1 font-display text-xl font-bold text-[#17231B] tabular-nums">
                {formatINR(estimatedTransportTotal)}
              </p>
              <p className="text-[11px] text-[#55695C]">
                {topBidPrice > 0 ? 'Farm-gate buyer pickup' : 'Est. mandi haulage'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[#55695C]">Estimated Net Revenue</p>
              <p className="mt-1 font-display text-xl font-bold text-[#14532D] tabular-nums">
                {formatINR(estimatedNetRevenue)}
              </p>
              <p className="text-[11px] text-[#16A34A] font-medium">{trendLabel}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>Historical Reference Price Trend — {crop}</CardTitle>
                  <CardDescription>
                    Source: Sample Agmarknet Reference Series (₹/qtl)
                  </CardDescription>
                </div>
                <Badge variant="amber">DEMO REFERENCE DATA</Badge>
              </div>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6EFE8" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="modal" name="Modal Price (₹)" stroke="#16A34A" fill="#DCFCE7" strokeWidth={2} />
                  <Area type="monotone" dataKey="max" name="Max Price (₹)" stroke="#14532D" fill="none" strokeWidth={1.5} strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-[#16A34A]" />
                Suggested Selling Opportunity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/40 p-3.5 space-y-1.5">
                <p className="font-bold text-[#14532D]">
                  {topBidPrice >= referenceModal && topBidPrice > 0
                    ? 'Direct Live Auction Outperforms Local Mandi Modal'
                    : 'Compare Direct Buyer Bids vs Nearby APMC'}
                </p>
                <p className="text-[#3C5143] leading-relaxed">
                  For <strong>{qtyNum} qtl</strong> of <strong>Grade {quality} {crop}</strong> near{' '}
                  <strong>{location}</strong> ({timeline} horizon):{' '}
                  {topBidPrice > 0
                    ? `Current top live bid is ₹${topBidPrice}/qtl with farm-gate pickup, beating sample mandi modal (₹${referenceModal}/qtl) without transport deductions.`
                    : `Highest sample mandi modal is ₹${referenceModal}/qtl at ${bestMandi?.marketName || 'regional APMC'}. Listing for live buyer bids can reduce freight costs.`}
                </p>
              </div>

              <div className="rounded-lg border border-[#E2EBE4] p-3 space-y-1">
                <p className="font-semibold text-[#17231B] flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-[#16A34A]" />
                  Available Market Benchmarks (Sample)
                </p>
                {cropMarkets.slice(-3).map((m) => (
                  <div key={m.id} className="flex justify-between text-[#55695C]">
                    <span>{m.marketName}</span>
                    <strong className="text-[#17231B] tabular-nums">{formatINR(m.modalPrice)}/qtl</strong>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-950 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>
                  Transparency Notice: Live buyer bids are actual platform records; mandi price series
                  above are clearly labelled sample reference data. Future prices are estimates, not guarantees.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
