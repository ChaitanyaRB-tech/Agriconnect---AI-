import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Copy, Gavel, Sparkles } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SelectInput, Textarea, Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatINR } from '@/lib/utils';

export function BuyerNegotiationInsightsPage() {
  const { listings, bids, marketPrices } = useApp();
  const { toast } = useToast();

  const openLots = listings.filter((l) => l.status === 'open');
  const [selectedId, setSelectedId] = useState(openLots[0]?.id || '');
  const activeLot = openLots.find((l) => l.id === selectedId) ?? openLots[0];

  const lotBids = useMemo(
    () =>
      activeLot
        ? [...bids]
            .filter((b) => b.listingId === activeLot.id)
            .sort((a, b) => b.pricePerQuintal - a.pricePerQuintal)
        : [],
    [activeLot, bids]
  );

  const highest = lotBids[0]?.pricePerQuintal || activeLot?.minAcceptablePrice || 0;
  const recommendedTarget = highest + 50;
  const refMandi = activeLot
    ? marketPrices.find((m) =>
        m.cropName.toLowerCase().includes(activeLot.cropName.split(' ')[0].toLowerCase())
      )
    : undefined;

  const [transportPerQtl, setTransportPerQtl] = useState('95');
  const [draftMsg, setDraftMsg] = useState('');

  const generatedMessage =
    draftMsg ||
    (activeLot
      ? `Namaste ${activeLot.farmerName}, we are offering ${formatINR(
          recommendedTarget
        )}/qtl for your ${activeLot.quantityQuintals} qtl ${
          activeLot.cropName
        } lot with instant prepaid wallet settlement and farm-gate pickup within 24 hours.`
      : '');

  const landedCost = recommendedTarget + Number(transportPerQtl || 0);

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="default">Buyer Negotiation Insights</Badge>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
              AI Offer & Landed-Cost Analyzer
            </h1>
            <p className="text-sm text-[#55695C]">
              Evaluate competing bids, estimate farm-to-warehouse landed cost, and craft respectful farmer messages.
            </p>
          </div>
          {openLots.length > 0 && (
            <SelectInput
              value={activeLot?.id || ''}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setDraftMsg('');
              }}
              className="w-72"
            >
              {openLots.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.cropName} — {l.district} ({l.quantityQuintals} qtl)
                </option>
              ))}
            </SelectInput>
          )}
        </div>

        {activeLot ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-5 w-5 text-[#F59E0B]" />
                  Competitive Bid Positioning — {activeLot.cropName}
                </CardTitle>
                <CardDescription>
                  No automatic bids are ever placed without your explicit submission.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-3">
                    <p className="text-xs text-[#5A6E60]">Current Top Bid</p>
                    <p className="font-display text-xl font-bold text-[#17231B]">
                      {formatINR(highest)}/qtl
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/50 p-3">
                    <p className="text-xs text-[#14532D]">Suggested Lead Bid</p>
                    <p className="font-display text-xl font-bold text-[#14532D]">
                      {formatINR(recommendedTarget)}/qtl
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold">
                    Estimated Transport & Handling (₹/qtl)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={transportPerQtl}
                    onChange={(e) => setTransportPerQtl(e.target.value)}
                  />
                </div>

                <div className="rounded-xl border border-[#DCE6DF] p-3.5 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#5A6E60]">Total Lot Outlay ({activeLot.quantityQuintals} qtl)</span>
                    <span className="font-semibold">
                      {formatINR(recommendedTarget * activeLot.quantityQuintals)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5A6E60]">Estimated Landed Rate</span>
                    <span className="font-bold text-[#14532D]">{formatINR(landedCost)}/qtl</span>
                  </div>
                  {refMandi && (
                    <div className="flex justify-between">
                      <span className="text-[#5A6E60]">
                        Ref Mandi Modal ({refMandi.marketName})
                      </span>
                      <span className="font-semibold text-[#16A34A]">
                        {formatINR(refMandi.modalPrice)}/qtl
                      </span>
                    </div>
                  )}
                </div>

                <Button asChild className="w-full">
                  <Link to={`/buyer/bidding/${activeLot.id}`}>
                    <Gavel className="h-4 w-4" />
                    Go to Live Terminal to Place Bid
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bot className="h-5 w-5 text-[#16A34A]" />
                  Direct Farmer Offer Message (Editable)
                </CardTitle>
                <CardDescription>
                  Edit and copy this clear message to send in the listing chat.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  rows={5}
                  value={generatedMessage}
                  onChange={(e) => setDraftMsg(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      void navigator.clipboard?.writeText(generatedMessage);
                      toast({ title: 'Message copied', variant: 'success' });
                    }}
                  >
                    <Copy className="h-4 w-4" />
                    Copy Message
                  </Button>
                  <Button asChild variant="secondary">
                    <Link to={`/buyer/bidding/${activeLot.id}`}>Open Farmer Chat</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-sm text-[#5A6E60]">
              No open lots currently available for negotiation analysis.
            </CardContent>
          </Card>
        )}
      </div>
    </PortalLayout>
  );
}
