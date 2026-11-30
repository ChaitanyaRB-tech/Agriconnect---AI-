import { useMemo } from 'react';
import { BarChart3, Download } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { generateTransactionReportPDF } from '@/lib/pdfGenerator';
import { formatINR } from '@/lib/utils';

const COLORS = ['#14532D', '#16A34A', '#F59E0B', '#64748B'];

export function AdminAnalyticsPage() {
  const { currentUser, listings, transactions, profiles, bids, logisticsRequests } = useApp();
  const { toast } = useToast();

  const listingStatusData = useMemo(() => {
    const counts = { open: 0, sold: 0, closed: 0, cancelled: 0 };
    listings.forEach((l) => {
      counts[l.status] = (counts[l.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name: name.toUpperCase(), value }));
  }, [listings]);

  const cropValueData = useMemo(() => {
    return listings.map((l) => ({
      crop: l.cropName.slice(0, 12),
      floorValue: l.minAcceptablePrice * l.quantityQuintals,
      topBidValue: (l.highestBid || l.minAcceptablePrice) * l.quantityQuintals,
    }));
  }, [listings]);

  const avgBidsPerLot = listings.length ? (bids.length / listings.length).toFixed(1) : '0';

  return (
    <PortalLayout allowedRole="admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">
              Platform Analytics &amp; Market Health
            </h1>
            <p className="text-sm text-[#55695C]">
              Macro auction liquidity, crop lot valuation uplift above floor price, and user engagement metrics.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => {
              const filename = generateTransactionReportPDF({
                transactions,
                user: currentUser,
                title: 'Platform-Wide Settlement & Audit Report',
                scopeLabel: 'AgriConnect AI Executive Analytics Export',
                profiles,
                logisticsRequests,
              });
              toast({
                title: 'Audit Report PDF Downloaded',
                description: `Saved ${filename}`,
                variant: 'success',
              });
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Download Audit Report (PDF)
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs text-[#5A6E60]">Average Bids per Crop Lot</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#14532D]">{avgBidsPerLot}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs text-[#5A6E60]">Verified Accounts</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#16A34A]">
                {profiles.filter((p) => p.platformVerified).length} / {profiles.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs text-[#5A6E60]">Settled Trade Volume</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#17231B]">
                {formatINR(
                  transactions
                    .filter((t) => t.paymentStatus === 'paid')
                    .reduce((a, b) => a + b.totalAmount, 0)
                )}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="h-5 w-5 text-[#16A34A]" />
                Lot Floor Valuation vs Competitive Top Bid Valuation
              </CardTitle>
              <CardDescription>
                Shows price discovery gain created by competitive buyer bidding
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropValueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4ECE6" />
                  <XAxis dataKey="crop" tick={{ fontSize: 11, fill: '#55695C' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#55695C' }} />
                  <Tooltip formatter={(val: number) => formatINR(val)} />
                  <Bar dataKey="floorValue" name="Floor Value" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="topBidValue" name="Top Bid Value" fill="#16A34A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base">Listing Lifecycle Split</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={listingStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {listingStatusData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
