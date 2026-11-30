import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Gavel } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SelectInput } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApp } from '@/store/AppContext';
import { formatINR } from '@/lib/utils';

export function BuyerCropComparisonPage() {
  const { listings, marketPrices } = useApp();
  const [cropFilter, setCropFilter] = useState('ALL');

  const cropNames = useMemo(
    () => Array.from(new Set(listings.map((l) => l.cropName))),
    [listings]
  );

  const visibleLots = useMemo(
    () =>
      listings.filter(
        (l) => l.status === 'open' && (cropFilter === 'ALL' || l.cropName === cropFilter)
      ),
    [listings, cropFilter]
  );

  const chartData = useMemo(
    () =>
      visibleLots.map((lot) => {
        const ref = marketPrices.find((m) =>
          m.cropName.toLowerCase().includes(lot.cropName.split(' ')[0].toLowerCase())
        );
        return {
          name: `${lot.cropName.slice(0, 14)} (${lot.district})`,
          floorPrice: lot.minAcceptablePrice,
          highestBid: lot.highestBid || lot.minAcceptablePrice,
          mandiModal: ref?.modalPrice || lot.minAcceptablePrice + 150,
        };
      }),
    [visibleLots, marketPrices]
  );

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">
              Crop Lot & Mandi Price Comparison
            </h1>
            <p className="text-sm text-[#55695C]">
              Compare farm-gate floor prices and live bids against Sample Agmarknet Reference benchmarks.
            </p>
          </div>
          <SelectInput
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="w-60"
          >
            <option value="ALL">All Open Crops</option>
            {cropNames.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectInput>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-5 w-5 text-[#16A34A]" />
              Floor vs Live Top Bid vs Reference Mandi Modal (₹/qtl)
            </CardTitle>
            <CardDescription>
              Reference mandi values marked as Sample Agmarknet Reference when live API is unconfigured.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4ECE6" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#55695C' }} />
                <YAxis tick={{ fontSize: 11, fill: '#55695C' }} />
                <Tooltip formatter={(val: number) => `${formatINR(val)}/qtl`} />
                <Legend />
                <Bar dataKey="floorPrice" name="Farmer Floor" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="highestBid" name="Live Top Bid" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="mandiModal" name="Ref Mandi Modal" fill="#14532D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleLots.map((lot) => (
            <Card key={lot.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-[#17231B]">{lot.cropName}</p>
                    <Badge variant="outline">Grade {lot.qualityGrade}</Badge>
                  </div>
                  <p className="text-xs text-[#55695C]">
                    {lot.farmerName} • {lot.district}, {lot.state} • {lot.quantityQuintals} qtl
                  </p>
                  <p className="mt-1 text-xs text-[#14532D]">
                    Floor: {formatINR(lot.minAcceptablePrice)} • Top Bid:{' '}
                    <strong>{formatINR(lot.highestBid || lot.minAcceptablePrice)}</strong>
                  </p>
                </div>
                <Button asChild size="sm">
                  <Link to={`/buyer/bidding/${lot.id}`}>
                    <Gavel className="h-3.5 w-3.5" />
                    Bid Lot
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}
