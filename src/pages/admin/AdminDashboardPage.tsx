import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Wheat,
  Gavel,
  Receipt,
  ShieldCheck,
  RotateCcw,
  ArrowRight,
  Wrench,
  Tag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DownloadProjectZipButton } from '@/components/shared/DownloadProjectZipButton';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatDateTime, formatINR } from '@/lib/utils';

export function AdminDashboardPage() {
  const {
    profiles,
    listings,
    bids,
    transactions,
    equipment,
    resetDemoPlatform,
  } = useApp();
  const { toast } = useToast();

  const farmersCount = profiles.filter((p) => p.role === 'farmer').length;
  const buyersCount = profiles.filter((p) => p.role === 'buyer').length;
  const openLots = listings.filter((l) => l.status === 'open').length;
  const totalGmv = transactions
    .filter((t) => t.paymentStatus !== 'refunded')
    .reduce((acc, t) => acc + t.totalAmount, 0);

  const categoryChart = useMemo(() => {
    const map = new Map<string, number>();
    listings.forEach((l) => {
      map.set(l.category, (map.get(l.category) || 0) + l.quantityQuintals);
    });
    return Array.from(map.entries()).map(([category, quintals]) => ({ category, quintals }));
  }, [listings]);

  const handleReset = () => {
    resetDemoPlatform();
    toast({
      title: 'Demo State Reset',
      description: 'All seed listings, bids, wallets, and transactions restored.',
      variant: 'info',
    });
  };

  return (
    <PortalLayout allowedRole="admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="forest">Platform Governance Console</Badge>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
              AgriConnect AI Admin Command
            </h1>
            <p className="text-sm text-[#55695C]">
              Monitor farmers, buyers, live auctions, escrow settlements, and sponsored equipment deals.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <DownloadProjectZipButton variant="secondary" />
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              Reset Hackathon Demo Data
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A6E60]">Registered Users</span>
                <Users className="h-4 w-4 text-[#14532D]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold">{profiles.length}</p>
              <p className="mt-1 text-xs text-[#5A6E60]">
                {farmersCount} Farmers • {buyersCount} Buyers
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A6E60]">Crop Listings</span>
                <Wheat className="h-4 w-4 text-[#16A34A]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold">{listings.length}</p>
              <p className="mt-1 text-xs text-[#5A6E60]">{openLots} open auctions live</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A6E60]">Total Competing Bids</span>
                <Gavel className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold">{bids.length}</p>
              <p className="mt-1 text-xs text-[#5A6E60]">Atomic DB/state validation</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A6E60]">Platform Trade GMV</span>
                <Receipt className="h-4 w-4 text-[#16A34A]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold">{formatINR(totalGmv)}</p>
              <p className="mt-1 text-xs text-[#5A6E60]">{transactions.length} recorded trades</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">Listed Volume by Crop Category (Quintals)</CardTitle>
              <CardDescription>Live breakdown across active and closed platform lots</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4ECE6" />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#55695C' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#55695C' }} />
                  <Tooltip />
                  <Bar dataKey="quintals" fill="#16A34A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">Governance Modules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/admin/users">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                    Verify & Moderate Users ({profiles.length})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/admin/transactions">
                  <span className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-[#14532D]" />
                    Audit Trades & Refunds ({transactions.length})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/admin/equipment">
                  <span className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-[#16A34A]" />
                    Manage Equipment Catalog ({equipment.length})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/admin/offers">
                  <span className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-[#F59E0B]" />
                    Sponsored Company Offers
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Latest Platform Transactions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#17231B]">
                    {tx.cropName} ({tx.quantityQuintals} qtl) • {tx.farmerName} → {tx.buyerName}
                  </p>
                  <p className="text-xs text-[#55695C]">
                    {tx.receiptNumber} • {formatDateTime(tx.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={tx.paymentStatus === 'paid' ? 'default' : 'amber'}>
                    {tx.paymentStatus.toUpperCase()}
                  </Badge>
                  <span className="font-display font-bold text-[#14532D]">
                    {formatINR(tx.totalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
