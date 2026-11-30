import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Gavel,
  MessageSquare,
  SlidersHorizontal,
  Send,
  Wheat,
} from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectInput, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TrustVerificationCard } from '@/components/shared/TrustVerificationCard';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatDate, formatDateTime, formatINR } from '@/lib/utils';
import type { CropListing } from '@/types/domain';

export function BuyerMarketplacePage() {
  const {
    listings,
    profiles,
    transactions,
    reviews,
    listingMessages,
    placeBid,
    sendListingMessage,
  } = useApp();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [minQty, setMinQty] = useState('');
  const [sortBy, setSortBy] = useState<'highest' | 'lowest_floor' | 'quantity'>('highest');

  const [selectedLot, setSelectedLot] = useState<CropListing | null>(null);
  const [bidLot, setBidLot] = useState<CropListing | null>(null);
  const [bidPrice, setBidPrice] = useState('');
  const [bidQty, setBidQty] = useState('');
  const [deliveryTerms, setDeliveryTerms] = useState('Farm-gate pickup within 48 hrs');
  const [bidNotes, setBidNotes] = useState('');
  const [chatText, setChatText] = useState('');

  const states = useMemo(
    () => Array.from(new Set(listings.map((l) => l.state))).sort(),
    [listings]
  );

  const filtered = useMemo(() => {
    return listings
      .filter((l) => {
        if (l.status !== 'open') return false;
        const q = query.trim().toLowerCase();
        const matchQ =
          !q ||
          l.cropName.toLowerCase().includes(q) ||
          l.variety.toLowerCase().includes(q) ||
          l.district.toLowerCase().includes(q) ||
          l.farmerName.toLowerCase().includes(q);
        const matchState = stateFilter === 'ALL' || l.state === stateFilter;
        const matchGrade = gradeFilter === 'ALL' || l.qualityGrade === gradeFilter;
        const matchCat = categoryFilter === 'ALL' || l.category === categoryFilter;
        const matchQty = !minQty || l.quantityQuintals >= Number(minQty);
        return matchQ && matchState && matchGrade && matchCat && matchQty;
      })
      .sort((a, b) => {
        if (sortBy === 'lowest_floor') return a.minAcceptablePrice - b.minAcceptablePrice;
        if (sortBy === 'quantity') return b.quantityQuintals - a.quantityQuintals;
        return (b.highestBid || b.minAcceptablePrice) - (a.highestBid || a.minAcceptablePrice);
      });
  }, [listings, query, stateFilter, gradeFilter, categoryFilter, minQty, sortBy]);

  const openBidModal = (lot: CropListing) => {
    setBidLot(lot);
    const suggested = Math.max(lot.minAcceptablePrice, lot.highestBid ? lot.highestBid + 50 : lot.minAcceptablePrice);
    setBidPrice(String(suggested));
    setBidQty(String(lot.quantityQuintals));
    setBidNotes('');
  };

  const handlePlaceBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidLot) return;
    const res = placeBid({
      listingId: bidLot.id,
      pricePerQuintal: Number(bidPrice),
      quantityQuintals: Number(bidQty),
      deliveryTerms,
      notes: bidNotes,
    });
    if (!res.ok) {
      toast({ title: 'Bid Rejected', description: res.message, variant: 'error' });
      return;
    }
    toast({ title: 'Live Bid Placed!', description: res.message, variant: 'success' });
    setBidLot(null);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLot) return;
    const res = sendListingMessage(selectedLot.id, chatText);
    if (!res.ok) {
      toast({ title: 'Message Failed', description: res.message, variant: 'error' });
      return;
    }
    setChatText('');
  };

  const selectedFarmer = selectedLot
    ? profiles.find((p) => p.id === selectedLot.farmerId)
    : undefined;
  const lotChat = selectedLot
    ? listingMessages.filter((m) => m.listingId === selectedLot.id)
    : [];

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="default">Direct Farm-to-Buyer Marketplace</Badge>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
              Browse Verified Harvest Lots
            </h1>
            <p className="text-sm text-[#55695C]">
              Zero commission-agent markup. Filter by state, grade, and lot size, then bid live or message farmers directly.
            </p>
          </div>
          <Button asChild variant="forest">
            <Link to="/buyer/bidding">
              <Gavel className="h-4 w-4" />
              Live Bidding Terminal
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-[#6B7F72]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search crop, variety, district, farmer..."
                className="pl-9"
              />
            </div>
            <SelectInput value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
              <option value="ALL">All States</option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectInput>
            <SelectInput value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
              <option value="ALL">All Grades</option>
              <option value="A">Grade A</option>
              <option value="B">Grade B</option>
              <option value="C">Grade C</option>
            </SelectInput>
            <SelectInput value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="ALL">All Categories</option>
              <option value="Grains">Grains</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Cash Crops">Cash Crops</option>
              <option value="Pulses">Pulses</option>
              <option value="Spices">Spices</option>
              <option value="Oilseeds">Oilseeds</option>
            </SelectInput>
            <div className="flex gap-2">
              <Input
                type="number"
                min={0}
                value={minQty}
                onChange={(e) => setMinQty(e.target.value)}
                placeholder="Min qtl"
                className="w-24"
              />
              <SelectInput
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="highest">Highest Bid</option>
                <option value="lowest_floor">Lowest Floor</option>
                <option value="quantity">Largest Lot</option>
              </SelectInput>
            </div>
          </CardContent>
        </Card>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-14 text-center">
              <SlidersHorizontal className="h-10 w-10 text-[#8AA091]" />
              <p className="mt-3 font-semibold text-[#17231B]">No matching open crop lots</p>
              <p className="mt-1 text-sm text-[#5A6E60]">
                Adjust your location, quality grade, or minimum quantity filters.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((lot) => {
              const farmer = profiles.find((p) => p.id === lot.farmerId);
              return (
                <Card key={lot.id} className="overflow-hidden flex flex-col">
                  <div className="relative h-44 bg-[#E6EFE8]">
                    {lot.imageUrls[0] ? (
                      <img
                        src={lot.imageUrls[0]}
                        alt={lot.cropName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#5A6E60]">
                        <Wheat className="h-10 w-10" />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex gap-1.5">
                      <Badge variant="forest">Grade {lot.qualityGrade}</Badge>
                      <Badge variant="default">{lot.category}</Badge>
                    </div>
                    <div className="absolute right-3 top-3">
                      <Badge variant="amber">{lot.bidCount} bids</Badge>
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{lot.cropName}</CardTitle>
                    <p className="text-xs text-[#55695C]">
                      {lot.variety} • Harvested {formatDate(lot.harvestDate)}
                    </p>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-[#4C6053]">
                        <MapPin className="h-3.5 w-3.5 text-[#16A34A]" />
                        {lot.location}, {lot.district}, {lot.state}
                      </div>
                      {farmer && (
                        <TrustVerificationCard
                          profile={farmer}
                          transactions={transactions}
                          reviews={reviews}
                          compact
                        />
                      )}
                      <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#E4ECE6] bg-[#F8FAF7] p-2.5 text-center">
                        <div>
                          <p className="text-[10px] text-[#5A6E60]">Quantity</p>
                          <p className="text-xs font-bold text-[#17231B]">{lot.quantityQuintals} qtl</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#5A6E60]">Floor</p>
                          <p className="text-xs font-bold text-[#17231B]">
                            {formatINR(lot.minAcceptablePrice)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#5A6E60]">Top Bid</p>
                          <p className="text-xs font-bold text-[#16A34A]">
                            {formatINR(lot.highestBid || lot.minAcceptablePrice)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" className="flex-1" onClick={() => openBidModal(lot)}>
                        <Gavel className="h-3.5 w-3.5" />
                        Place Bid
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedLot(lot)}
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Details & Chat
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Lot Details + Direct Farmer Chat Dialog */}
      <Dialog open={Boolean(selectedLot)} onOpenChange={(o) => !o && setSelectedLot(null)}>
        <DialogContent className="max-w-2xl">
          {selectedLot && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {selectedLot.cropName} — {selectedLot.variety}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-[#4C6053]">{selectedLot.description}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#E2EBE4] bg-[#F8FAF7] p-3 text-xs space-y-1">
                    <p>
                      <span className="font-semibold">Farmer:</span> {selectedLot.farmerName}
                    </p>
                    <p>
                      <span className="font-semibold">Origin:</span> {selectedLot.location},{' '}
                      {selectedLot.district}, {selectedLot.state}
                    </p>
                    <p>
                      <span className="font-semibold">Lot Size:</span> {selectedLot.quantityQuintals} quintals
                    </p>
                    <p>
                      <span className="font-semibold">Min Acceptable:</span>{' '}
                      {formatINR(selectedLot.minAcceptablePrice)}/qtl
                    </p>
                  </div>
                  {selectedFarmer && (
                    <TrustVerificationCard
                      profile={selectedFarmer}
                      transactions={transactions}
                      reviews={reviews}
                      compact
                    />
                  )}
                </div>

                <div className="rounded-xl border border-[#DCE6DF] p-3.5 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#55695C]">
                    Direct Farmer-Buyer Messages ({lotChat.length})
                  </p>
                  <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                    {lotChat.length === 0 ? (
                      <p className="text-xs text-[#6E8174]">
                        No messages yet. Ask about moisture content, packaging, or pickup access.
                      </p>
                    ) : (
                      lotChat.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-lg bg-[#F4F8F5] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between text-[11px] text-[#5A6E60]">
                            <span className="font-semibold text-[#14532D]">
                              {m.senderName} ({m.senderRole})
                            </span>
                            <span>{formatDateTime(m.createdAt)}</span>
                          </div>
                          <p className="mt-1 text-[#17231B]">{m.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <Input
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="Write a direct message to the farmer..."
                    />
                    <Button type="submit" size="sm">
                      <Send className="h-3.5 w-3.5" />
                      Send
                    </Button>
                  </form>
                </div>

                <div className="flex justify-end gap-2">
                  <Button asChild variant="outline">
                    <Link to={`/buyer/bidding/${selectedLot.id}`}>Open in Live Terminal</Link>
                  </Button>
                  <Button
                    onClick={() => {
                      const lot = selectedLot;
                      setSelectedLot(null);
                      openBidModal(lot);
                    }}
                  >
                    Place Competitive Bid
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Quick Bid Placement Modal */}
      <Dialog open={Boolean(bidLot)} onOpenChange={(o) => !o && setBidLot(null)}>
        <DialogContent>
          {bidLot && (
            <>
              <DialogHeader>
                <DialogTitle>Place Live Bid — {bidLot.cropName}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handlePlaceBid} className="space-y-3">
                <div className="rounded-lg bg-[#F8FAF7] border border-[#E2EBE4] p-3 text-xs space-y-1">
                  <p>
                    Farmer Floor Price: <strong>{formatINR(bidLot.minAcceptablePrice)}/qtl</strong>
                  </p>
                  <p>
                    Current Highest Bid:{' '}
                    <strong className="text-[#16A34A]">
                      {bidLot.highestBid ? `${formatINR(bidLot.highestBid)}/qtl` : 'No bids yet'}
                    </strong>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold">Offer Price (₹/qtl)</label>
                    <Input
                      type="number"
                      min={bidLot.minAcceptablePrice}
                      value={bidPrice}
                      onChange={(e) => setBidPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Quantity (Quintals)</label>
                    <Input
                      type="number"
                      min={1}
                      max={bidLot.quantityQuintals}
                      value={bidQty}
                      onChange={(e) => setBidQty(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold">Delivery Terms</label>
                  <Input
                    value={deliveryTerms}
                    onChange={(e) => setDeliveryTerms(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Notes for Farmer (optional)</label>
                  <Textarea
                    value={bidNotes}
                    onChange={(e) => setBidNotes(e.target.value)}
                    placeholder="Payment via prepaid wallet immediately on acceptance..."
                  />
                </div>
                <div className="rounded-lg bg-[#DCFCE7] p-3 text-xs font-semibold text-[#14532D] flex justify-between">
                  <span>Estimated Total Bid Value</span>
                  <span>{formatINR(Number(bidPrice || 0) * Number(bidQty || 0))}</span>
                </div>
                <Button type="submit" className="w-full">
                  Submit Competitive Bid
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PortalLayout>
  );
}
