import { Link } from 'react-router-dom';
import {
  Award,
  Bot,
  Gavel,
  PlusCircle,
  Stethoscope,
  TrendingUp,
  Wheat,
  IndianRupee,
  CheckCircle2,
  Bell,
  ArrowRight,
  MapPin,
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LiveIndicator } from '@/components/ui/skeleton';
import { useApp } from '@/store/AppContext';
import { formatINR, formatDateTime } from '@/lib/utils';

export function FarmerDashboardPage() {
  const { currentUser, listings, bids, transactions, notifications, marketPrices, t } = useApp();

  const myListings = listings.filter((l) => l.farmerId === currentUser?.id);
  const myListingIds = new Set(myListings.map((l) => l.id));
  const myBids = bids.filter((b) => myListingIds.has(b.listingId) && b.status !== 'rejected');
  const highestOffer = myBids.reduce((max, b) => Math.max(max, b.pricePerQuintal), 0);
  const myTx = transactions.filter((tx) => tx.farmerId === currentUser?.id);
  const totalEarnings = myTx.reduce((sum, tx) => sum + tx.totalAmount, 0);
  const myNotifications = notifications.filter((n) => n.userId === currentUser?.id).slice(0, 4);

  const paddyTrend = marketPrices
    .filter((m) => m.cropName === 'Paddy (Sona Masoori)')
    .slice(0, 6)
    .map((m) => ({
      date: m.recordedDate.slice(5),
      mandi: m.modalPrice,
      platformBid: Math.max(m.modalPrice + 120, highestOffer || m.modalPrice + 80),
    }));

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        {/* Welcome & Large Accessible Quick Actions */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#CFE4D4] bg-white p-5 sm:flex-row sm:items-center sm:justify-between shadow-soft">
          <div>
            <div className="flex items-center gap-2">
              <LiveIndicator label="FARMER PORTAL" />
              <span className="text-xs text-[#55695C]">{currentUser?.location}</span>
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-bold text-[#17231B]">
              Namaste, {currentUser?.fullName}
            </h1>
            <p className="text-xs text-[#55695C]">
              Zero-fee direct trading • Your open listings are receiving live buyer competition.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button asChild size="lg">
              <Link to="/farmer/listings/new">
                <PlusCircle className="h-4 w-4" />
                List New Crop
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/farmer/crop-doctor">
                <Stethoscope className="h-4 w-4" />
                AI Crop Doctor
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/farmer/ai-assistant">
                <Bot className="h-4 w-4 text-[#16A34A]" />
                {t.aiCopilot}
              </Link>
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {[
            { label: 'Total Crop Listings', value: String(myListings.length), icon: Wheat, sub: `${myListings.filter((l) => l.status === 'open').length} open` },
            { label: 'Active Bids', value: String(myBids.length), icon: Gavel, sub: 'Live buyer offers' },
            { label: 'Highest Offer', value: highestOffer ? `${formatINR(highestOffer)}/qtl` : '—', icon: TrendingUp, sub: 'Across open lots' },
            { label: 'Completed Trades', value: String(myTx.length), icon: CheckCircle2, sub: 'Verified receipts' },
            { label: 'Total Earnings', value: formatINR(totalEarnings), icon: IndianRupee, sub: 'Direct to farmer' },
            { label: 'Reward Points', value: `${currentUser?.rewardPoints ?? 0} pts`, icon: Award, sub: 'Equipment credits' },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.label}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#55695C]">{kpi.label}</span>
                    <Icon className="h-4 w-4 text-[#16A34A]" />
                  </div>
                  <p className="mt-2 font-display text-xl font-bold text-[#17231B] tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#55695C]">{kpi.sub}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Action Strip (6 Required Actions) */}
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { to: '/farmer/listings/new', label: 'List New Crop', icon: PlusCircle },
            { to: '/farmer/crop-doctor', label: 'AI Crop Doctor', icon: Stethoscope },
            { to: '/farmer/ai-assistant', label: 'Ask AI Assistant', icon: Bot },
            { to: '/farmer/smart-selling', label: 'Check Market Prices', icon: TrendingUp },
            { to: '/farmer/market-finder', label: 'Find Best Markets', icon: MapPin },
            { to: '/farmer/rewards', label: 'View Rewards', icon: Award },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <Link
                key={qa.to}
                to={qa.to}
                className="flex items-center gap-2.5 rounded-xl border border-[#DCE7DF] bg-white p-3.5 text-xs font-semibold text-[#14532D] hover:border-[#16A34A] hover:bg-[#DCFCE7]/40 transition-all shadow-soft"
              >
                <Icon className="h-4 w-4 text-[#16A34A] shrink-0" />
                <span>{qa.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Market Price Overview Chart */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>Market Benchmark vs Live Platform Bid</CardTitle>
                  <CardDescription>
                    Paddy (Sona Masoori) — Sample Agmarknet Reference vs Live Auction Offer (₹/qtl)
                  </CardDescription>
                </div>
                <Badge variant="amber">Reference + Live</Badge>
              </div>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={paddyTrend}>
                  <defs>
                    <linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8F0EA" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="platformBid"
                    name="Platform Top Bid (₹)"
                    stroke="#14532D"
                    strokeWidth={2}
                    fill="url(#greenFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="mandi"
                    name="Sample Mandi Modal (₹)"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    fill="none"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* AI Recommendations & Recent Activity */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#16A34A]" />
                AI Recommendations & Alerts
              </CardTitle>
              <CardDescription>Actionable insights grounded in your live lots</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg border border-[#BBF7D0] bg-[#DCFCE7]/40 p-3 text-xs space-y-1">
                <p className="font-semibold text-[#14532D]">
                  Live Bidding Opportunity
                </p>
                <p className="text-[#3C5445]">
                  Your open lots have {myBids.length} competing bids. Review net proceeds in the
                  Negotiation Copilot before accepting.
                </p>
                <Link
                  to="/farmer/bidding"
                  className="inline-flex items-center gap-1 font-semibold text-[#16A34A] hover:underline pt-0.5"
                >
                  Open Live Bidding Room <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {myNotifications.length === 0 ? (
                <p className="text-xs text-[#55695C] py-4 text-center">No recent notifications.</p>
              ) : (
                myNotifications.map((n) => (
                  <Link
                    key={n.id}
                    to={n.link || '/farmer/notifications'}
                    className="block rounded-lg border border-[#E6EFE8] p-3 hover:bg-[#F8FAF7] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#17231B]">{n.title}</p>
                      {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#55695C] line-clamp-2">{n.message}</p>
                    <p className="mt-1 text-[10px] text-[#7A8D80]">{formatDateTime(n.createdAt)}</p>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
