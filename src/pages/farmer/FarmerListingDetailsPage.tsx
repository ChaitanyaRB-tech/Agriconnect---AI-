import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Gavel, MapPin, MessageSquare, Send } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApp } from '@/store/AppContext';
import { formatDate, formatDateTime, formatINR } from '@/lib/utils';

export function FarmerListingDetailsPage() {
  const { id } = useParams();
  const { listings, bids, listingMessages, sendListingMessage } = useApp();
  const [msgText, setMsgText] = useState('');

  const listing = listings.find((l) => l.id === id) ?? listings[0];
  if (!listing) {
    return (
      <PortalLayout allowedRole="farmer">
        <p className="text-sm text-[#55695C]">Listing not found.</p>
      </PortalLayout>
    );
  }

  const lotBids = bids.filter((b) => b.listingId === listing.id);
  const messages = listingMessages.filter((m) => m.listingId === listing.id);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    sendListingMessage(listing.id, msgText);
    setMsgText('');
  };

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to="/farmer/listings">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to My Listings
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to={`/farmer/bidding/${listing.id}`}>
              <Gavel className="h-3.5 w-3.5" />
              Open Live Bidding Room
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7 overflow-hidden">
            <img
              src={listing.imageUrls[0] || '/images/crop-grain.jpg'}
              alt={listing.cropName}
              className="h-56 w-full object-cover"
            />
            <CardContent className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#17231B]">
                    {listing.cropName}
                  </h1>
                  <p className="text-xs text-[#55695C] flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-[#16A34A]" />
                    {listing.location}, {listing.state}
                  </p>
                </div>
                <Badge variant={listing.status === 'open' ? 'default' : 'forest'}>
                  {listing.status.toUpperCase()}
                </Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-[#F8FAF7] border border-[#E6EFE8] p-3 text-xs">
                <div>
                  <p className="text-[#55695C]">Quantity</p>
                  <p className="font-bold tabular-nums">{listing.quantityQuintals} qtl</p>
                </div>
                <div>
                  <p className="text-[#55695C]">Quality</p>
                  <p className="font-bold">Grade {listing.qualityGrade}</p>
                </div>
                <div>
                  <p className="text-[#55695C]">Min Price</p>
                  <p className="font-bold tabular-nums">{formatINR(listing.minAcceptablePrice)}/qtl</p>
                </div>
                <div>
                  <p className="text-[#55695C]">Highest Bid</p>
                  <p className="font-bold text-[#16A34A] tabular-nums">
                    {listing.highestBid ? `${formatINR(listing.highestBid)}/qtl` : '—'}
                  </p>
                </div>
              </div>

              <div className="text-xs text-[#3D5245] space-y-1">
                <p><strong>Variety:</strong> {listing.variety}</p>
                <p><strong>Harvest Date:</strong> {formatDate(listing.harvestDate)}</p>
                <p><strong>Description:</strong> {listing.description || 'No additional notes.'}</p>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-5 space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Received Bids ({lotBids.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {lotBids.length === 0 ? (
                  <p className="text-xs text-[#55695C]">No bids yet.</p>
                ) : (
                  lotBids.slice(0, 4).map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-lg border border-[#E6EFE8] p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#17231B]">{b.buyerBusiness || b.buyerName}</p>
                        <p className="text-[11px] text-[#55695C]">{b.deliveryTerms}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#14532D] tabular-nums">
                          {formatINR(b.pricePerQuintal)}/qtl
                        </p>
                        <Badge variant="outline" className="text-[10px]">{b.status}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#16A34A]" />
                  Direct Buyer-Farmer Messages
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {messages.length === 0 ? (
                    <p className="text-xs text-[#55695C]">No buyer inquiries yet.</p>
                  ) : (
                    messages.map((m) => (
                      <div key={m.id} className="rounded-lg bg-[#F8FAF7] border border-[#E6EFE8] p-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#14532D]">{m.senderName}</span>
                          <span className="text-[10px] text-[#7A8D80]">{formatDateTime(m.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-[#17231B]">{m.body}</p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleSend} className="flex gap-2">
                  <Input
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder="Reply to buyers..."
                    className="h-9 text-xs"
                  />
                  <Button type="submit" size="sm">
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
