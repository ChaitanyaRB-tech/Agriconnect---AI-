import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Gavel,
  Trophy,
  Wallet as WalletIcon,
  ShoppingBag,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Truck,
  Receipt,
} from 'lucide-react';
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LiveIndicator } from '@/components/ui/skeleton';
import { useApp } from '@/store/AppContext';
import { formatDateTime, formatINR } from '@/lib/utils';

export function BuyerDashboardPage() {
  const {
    currentUser,
    listings,
    bids,
    transactions,
    wallets,
    walletTransactions,
    logisticsRequests,
    marketPrices,
    t,
  } = useApp();

  const wallet = wallets.find((w) => w.buyerId === currentUser?.id);
  const myBids = bids.filter((b) => b.buyerId === currentUser?.id);
  const activeBids = myBids.filter((b) => b.status === 'active');
  const outbidBids = myBids.filter((b) => b.status === 'outbid');
  const myTx = transactions.filter((tx) => tx.buyerId === currentUser?.id);
  const pendingSettlements = myTx.filter((tx) => tx.paymentStatus === 'pending');
  const totalProcurement = myTx
    .filter((tx) => tx.paymentStatus === 'paid')
    .reduce((acc, tx) => acc + tx.totalAmount, 0);

  const openLots = listings.filter((l) => l.status === 'open');
  const isLowBalance = wallet ? wallet.balance < wallet.lowBalanceThreshold : true;

  const spendTrend = useMemo(() => {
    const recent = [...walletTransactions]
      .filter((w) => w.buyerId === currentUser?.id)
      .slice(0, 6)
      .reverse();
    if (recent.length === 0) {
      return [
        { label: 'W1', amount: 45000 },
        { label: 'W2', amount: 82000 },
        { label: 'W3', amount: 64000 },
        { label: 'W4', amount: 112000 },
      ];
    }
    return recent.map((w, idx) => ({
      label: w.type.toUpperCase() + ' #' + (idx + 1),
      amount: w.amount,
    }));
  }, [walletTransactions, currentUser?.id]);

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="default">Buyer Trading Terminal</Badge>
              <LiveIndicator label="LIVE ORDER BOOK" />
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
              Welcome, {currentUser?.businessName || currentUser?.fullName}
            </h1>
            <p className="text-sm text-[#55695C]">
              Direct farm-gate procurement across verified Indian produce lots with prepaid escrow settlement.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/buyer/wallet">
                <WalletIcon className="h-4 w-4" />
                Wallet: {formatINR(wallet?.balance ?? 0)}
              </Link>
            </Button>
            <Button asChild>
              <Link to="/buyer/bidding">
                <Gavel className="h-4 w-4" />
                Enter Live Terminal
              </Link>
            </Button>
          </div>
        </div>

        {isLowBalance && (
          <Card className="border-amber-200 bg-amber-50/80">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-[#17231B]">
                    Prepaid Wallet Balance Below Threshold ({formatINR(wallet?.lowBalanceThreshold ?? 25000)})
                  </p>
                  <p className="text-xs text-[#5A4E27]">
                    Add sandbox funds before settling accepted auctions. Bidding remains open.
                  </p>
                </div>
              </div>
              <Button asChild size="sm" variant="amber">
                <Link to="/buyer/wallet">Add Sandbox Funds</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A6E60]">Available Wallet</span>
                <WalletIcon className="h-4 w-4 text-[#16A34A]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#17231B]">
                {formatINR(wallet?.balance ?? 0)}
              </p>
              <p className="mt-1 text-xs text-[#5A6E60]">Prepaid buyer escrow ledger</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A6E60]">Active Leading Bids</span>
                <Gavel className="h-4 w-4 text-[#14532D]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#17231B]">
                {activeBids.length}
              </p>
              <p className="mt-1 text-xs text-[#5A6E60]">
                {outbidBids.length} outbid — review in terminal
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A6E60]">Won & Settled</span>
                <Trophy className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#17231B]">
                {myTx.length}
              </p>
              <p className="mt-1 text-xs text-[#5A6E60]">
                {pendingSettlements.length} pending wallet payment
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A6E60]">Procurement Volume</span>
                <TrendingUp className="h-4 w-4 text-[#16A34A]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#17231B]">
                {formatINR(totalProcurement)}
              </p>
              <p className="mt-1 text-xs text-[#5A6E60]">
                {openLots.length} live open crop lots
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">Wallet & Procurement Activity</CardTitle>
              <CardDescription>
                Recent prepaid wallet top-ups, settlements, and refunds
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spendTrend}>
                  <defs>
                    <linearGradient id="buyerSpendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16A34A" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4ECE6" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#55695C' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#55695C' }} />
                  <Tooltip formatter={(val: number) => formatINR(val)} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#14532D"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#buyerSpendGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">Quick Terminal Actions</CardTitle>
              <CardDescription>Jump to live bidding, AI pricing, or logistics</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              <Button asChild variant="outline" className="justify-between">
                <Link to="/buyer/marketplace">
                  <span className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-[#16A34A]" />
                    {t.browseProducts} ({openLots.length} open)
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-between">
                <Link to="/buyer/ai-bid-assistant">
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#F59E0B]" />
                    {t.aiBidAssistant}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-between">
                <Link to="/buyer/won-auctions">
                  <span className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-[#14532D]" />
                    Settle Won Auctions ({pendingSettlements.length})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-between">
                <Link to="/buyer/logistics">
                  <span className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-[#16A34A]" />
                    Logistics & Dispatch ({logisticsRequests.filter((l) => l.buyerId === currentUser?.id).length})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Open Harvest Lots</CardTitle>
                <CardDescription>Live competitive auctions accepting buyer bids</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/buyer/marketplace">View All</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {openLots.slice(0, 4).map((lot) => (
                <div
                  key={lot.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[#17231B]">{lot.cropName}</p>
                      <Badge variant="outline">Grade {lot.qualityGrade}</Badge>
                    </div>
                    <p className="text-xs text-[#55695C]">
                      {lot.farmerName} • {lot.district}, {lot.state} • {lot.quantityQuintals} qtl
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[11px] text-[#5A6E60]">Highest Bid</p>
                      <p className="font-display text-sm font-bold text-[#14532D]">
                        {formatINR(lot.highestBid || lot.minAcceptablePrice)}/qtl
                      </p>
                    </div>
                    <Button asChild size="sm">
                      <Link to={`/buyer/bidding/${lot.id}`}>Bid Now</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">Mandi Reference Snapshot</CardTitle>
              <CardDescription>Sample Agmarknet / Platform benchmark rates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {marketPrices.slice(0, 5).map((mp) => (
                <div
                  key={mp.id}
                  className="flex items-center justify-between rounded-lg border border-[#E6EEE8] px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#17231B]">{mp.cropName}</p>
                    <p className="text-[11px] text-[#5A6E60]">
                      {mp.marketName} • {mp.dataSource}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#14532D]">{formatINR(mp.modalPrice)}/qtl</p>
                    <p className="text-[11px] text-[#6E8174]">{formatDateTime(mp.recordedDate)}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
