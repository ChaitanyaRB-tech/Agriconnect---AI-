import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Gavel, ArrowUpRight, Send, MessageSquare, ShieldCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LiveIndicator } from '@/components/ui/skeleton';
import { TrustVerificationCard } from '@/components/shared/TrustVerificationCard';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatDateTime, formatINR } from '@/lib/utils';

export function BuyerLiveBiddingPage() {
  const { listingId } = useParams();
  const {
    currentUser,
    listings,
    bids,
    profiles,
    transactions,
    reviews,
    wallets,
    listingMessages,
    placeBid,
    sendListingMessage,
  } = useApp();
  const { toast } = useToast();

  const openLots = listings.filter((l) => l.status === 'open');
  const [selectedId, setSelectedId] = useState(
    listingId || openLots[0]?.id || listings[0]?.id || ''
  );

  const activeLot =
    listings.find((l) => l.id === selectedId) ?? openLots[0] ?? listings[0];

  const lotBids = useMemo(
    () =>
      activeLot
        ? [...bids]
            .filter((b) => b.listingId === activeLot.id)
            .sort((a, b) => b.pricePerQuintal - a.pricePerQuintal)
        : [],
    [activeLot, bids]
  );

  const topBid = lotBids[0];
  const minNextBid = activeLot
    ? Math.max(activeLot.minAcceptablePrice, topBid ? topBid.pricePerQuintal + 25 : activeLot.minAcceptablePrice)
    : 0;

  const [offerPrice, setOfferPrice] = useState('');
  const [offerQty, setOfferQty] = useState('');
  const [deliveryTerms, setDeliveryTerms] = useState('Farm-gate loading within 48 hrs');
  const [notes, setNotes] = useState('');
  const [chatMsg, setChatMsg] = useState('');

  const effectivePrice = Number(offerPrice || minNextBid);
  const effectiveQty = Number(offerQty || activeLot?.quantityQuintals || 0);
  const wallet = wallets.find((w) => w.buyerId === currentUser?.id);

  const chartData = useMemo(
    () =>
      [...lotBids]
        .reverse()
        .map((b, idx) => ({
          step: `Bid #${idx + 1}`,
          price: b.pricePerQuintal,
          buyer: b.buyerName.split(' ')[0],
        })),
    [lotBids]
  );

  const farmerProfile = activeLot
    ? profiles.find((p) => p.id === activeLot.farmerId)
    : undefined;
  const lotChat = activeLot
    ? listingMessages.filter((m) => m.listingId === activeLot.id)
    : [];

  const handleSubmitBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLot) return;
    const res = placeBid({
      listingId: activeLot.id,
      pricePerQuintal: effectivePrice,
      quantityQuintals: effectiveQty,
      deliveryTerms,
      notes,
    });
    if (!res.ok) {
      toast({ title: 'Bid Not Accepted', description: res.message, variant: 'error' });
      return;
    }
    toast({ title: 'Live Bid Broadcasted', description: res.message, variant: 'success' });
    setOfferPrice('');
    setNotes('');
  };

  const handleQuickBump = (bump: number) => {
    const base = topBid ? topBid.pricePerQuintal : activeLot?.minAcceptablePrice ?? 0;
    setOfferPrice(String(base + bump));
  };

  const handleChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLot) return;
    const res = sendListingMessage(activeLot.id, chatMsg);
    if (res.ok) setChatMsg('');
  };

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <LiveIndicator label="STOCK-STYLE ORDER BOOK" />
              <Badge variant="outline">Cross-Tab Live Sync</Badge>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
              Live Agricultural Bidding Terminal
            </h1>
            <p className="text-sm text-[#55695C]">
              Real-time competing bids synced across farmer and buyer sessions. Farmers retain full acceptance control.
            </p>
          </div>
          <div className="rounded-xl border border-[#DCE6DF] bg-white px-4 py-2 text-right">
            <p className="text-[11px] text-[#5A6E60]">Prepaid Wallet Balance</p>
            <p className="font-display text-lg font-bold text-[#14532D]">
              {formatINR(wallet?.balance ?? 0)}
            </p>
          </div>
        </div>

        {/* Ticker Strip of Lots */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {listings.map((lot) => {
            const active = activeLot?.id === lot.id;
            return (
              <button
                key={lot.id}
                onClick={() => {
                  setSelectedId(lot.id);
                  setOfferPrice('');
                  setOfferQty(String(lot.quantityQuintals));
                }}
                className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition-all ${
                  active
                    ? 'border-[#16A34A] bg-[#DCFCE7]/70 shadow-sm'
                    : 'border-[#DCE6DF] bg-white hover:bg-[#F8FAF7]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#17231B]">{lot.cropName}</span>
                  <Badge variant={lot.status === 'open' ? 'default' : 'muted'}>
                    {lot.status}
                  </Badge>
                </div>
                <p className="mt-0.5 text-[11px] text-[#55695C]">
                  Top: {formatINR(lot.highestBid || lot.minAcceptablePrice)}/qtl • {lot.bidCount} bids
                </p>
              </button>
            );
          })}
        </div>

        {activeLot && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Order Book & Price Chart */}
            <div className="space-y-6 lg:col-span-7">
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{activeLot.cropName}</CardTitle>
                      <Badge variant="forest">Grade {activeLot.qualityGrade}</Badge>
                      <Badge variant={activeLot.status === 'open' ? 'default' : 'muted'}>
                        {activeLot.status.toUpperCase()}
                      </Badge>
                    </div>
                    <CardDescription>
                      {activeLot.variety} • {activeLot.quantityQuintals} qtl • {activeLot.district},{' '}
                      {activeLot.state}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#5A6E60]">Current Top Bid</p>
                    <p className="font-display text-2xl font-bold text-[#16A34A]">
                      {formatINR(topBid?.pricePerQuintal || activeLot.minAcceptablePrice)}
                      <span className="text-xs font-normal text-[#5A6E60]">/qtl</span>
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="h-52">
                    {chartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E4ECE6" />
                          <XAxis dataKey="step" tick={{ fontSize: 11, fill: '#55695C' }} />
                          <YAxis
                            domain={['dataMin - 100', 'dataMax + 100']}
                            tick={{ fontSize: 11, fill: '#55695C' }}
                          />
                          <Tooltip formatter={(v: number) => `${formatINR(v)}/qtl`} />
                          <Line
                            type="monotone"
                            dataKey="price"
                            stroke="#16A34A"
                            strokeWidth={2.5}
                            dot={{ r: 4, fill: '#14532D' }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-[#D5E2D8] text-xs text-[#6E8174]">
                        No bids placed on this lot yet. Be the opening bidder above{' '}
                        {formatINR(activeLot.minAcceptablePrice)}/qtl.
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#55695C]">
                      Live Competing Order Book ({lotBids.length})
                    </h3>
                    <div className="space-y-2">
                      {lotBids.map((bid, index) => {
                        const isMine = bid.buyerId === currentUser?.id;
                        return (
                          <div
                            key={bid.id}
                            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-sm ${
                              index === 0
                                ? 'border-[#16A34A] bg-[#DCFCE7]/50'
                                : 'border-[#E2EBE4] bg-white'
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-[#17231B]">
                                  {bid.buyerBusiness || bid.buyerName}
                                </span>
                                {isMine && <Badge variant="blue">Your Bid</Badge>}
                                {index === 0 && bid.status === 'active' && (
                                  <Badge variant="default">Highest</Badge>
                                )}
                                {bid.status !== 'active' && (
                                  <Badge variant="muted">{bid.status}</Badge>
                                )}
                              </div>
                              <p className="text-xs text-[#5A6E60]">
                                {bid.quantityQuintals} qtl • {bid.deliveryTerms} •{' '}
                                {formatDateTime(bid.createdAt)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-display text-base font-bold text-[#14532D]">
                                {formatINR(bid.pricePerQuintal)}/qtl
                              </p>
                              <p className="text-xs text-[#55695C]">
                                Total {formatINR(bid.totalAmount)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Direct Farmer Messages */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MessageSquare className="h-4 w-4 text-[#16A34A]" />
                    Direct Farmer Desk
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="max-h-40 space-y-2 overflow-y-auto">
                    {lotChat.length === 0 ? (
                      <p className="text-xs text-[#6E8174]">
                        Send a direct question to {activeLot.farmerName} about lot grading or loading.
                      </p>
                    ) : (
                      lotChat.map((m) => (
                        <div key={m.id} className="rounded-lg bg-[#F8FAF7] px-3 py-2 text-xs">
                          <span className="font-semibold text-[#14532D]">{m.senderName}: </span>
                          <span>{m.body}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleChat} className="flex gap-2">
                    <Input
                      value={chatMsg}
                      onChange={(e) => setChatMsg(e.target.value)}
                      placeholder="Message farmer directly..."
                    />
                    <Button type="submit" size="sm">
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Right: Bid Execution Ticket + Farmer Trust */}
            <div className="space-y-6 lg:col-span-5">
              <Card className="border-[#BBF7D0]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Gavel className="h-5 w-5 text-[#16A34A]" />
                    Submit / Raise Competitive Bid
                  </CardTitle>
                  <CardDescription>
                    Floor price: {formatINR(activeLot.minAcceptablePrice)}/qtl • Max lot:{' '}
                    {activeLot.quantityQuintals} qtl
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {activeLot.status !== 'open' ? (
                    <div className="rounded-lg bg-[#F1F5F2] p-4 text-sm text-[#4C6053]">
                      This lot is <strong>{activeLot.status}</strong> and no longer accepting bids.
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitBid} className="space-y-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {[50, 100, 200].map((inc) => (
                          <Button
                            key={inc}
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => handleQuickBump(inc)}
                          >
                            <ArrowUpRight className="h-3 w-3" />+{formatINR(inc)}/qtl
                          </Button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold">Bid Price (₹/qtl)</label>
                          <Input
                            type="number"
                            min={activeLot.minAcceptablePrice}
                            value={offerPrice || minNextBid}
                            onChange={(e) => setOfferPrice(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold">Quantity (Quintals)</label>
                          <Input
                            type="number"
                            min={1}
                            max={activeLot.quantityQuintals}
                            value={offerQty || activeLot.quantityQuintals}
                            onChange={(e) => setOfferQty(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold">Delivery & Pickup Terms</label>
                        <Input
                          value={deliveryTerms}
                          onChange={(e) => setDeliveryTerms(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold">Offer Notes</label>
                        <Textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Immediate prepaid wallet settlement on acceptance..."
                        />
                      </div>

                      <div className="rounded-xl bg-[#F8FAF7] border border-[#DCE6DF] p-3 text-xs space-y-1">
                        <div className="flex justify-between">
                          <span className="text-[#5A6E60]">Total Lot Offer Value</span>
                          <span className="font-display text-sm font-bold text-[#14532D]">
                            {formatINR(effectivePrice * effectiveQty)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#5A6E60]">Spread Over Floor</span>
                          <span className="font-semibold text-[#16A34A]">
                            +{formatINR(Math.max(0, effectivePrice - activeLot.minAcceptablePrice))}/qtl
                          </span>
                        </div>
                      </div>

                      <Button type="submit" className="w-full" size="lg">
                        <Gavel className="h-4 w-4" />
                        Place Live Bid ({formatINR(effectivePrice)}/qtl)
                      </Button>

                      <div className="flex items-center justify-between text-xs text-[#5A6E60]">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                          Atomic bid validation enabled
                        </span>
                        <Link
                          to="/buyer/ai-bid-assistant"
                          className="font-semibold text-[#14532D] hover:underline"
                        >
                          Ask AI Bid Advisor →
                        </Link>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>

              {farmerProfile && (
                <TrustVerificationCard
                  profile={farmerProfile}
                  transactions={transactions}
                  reviews={reviews}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
