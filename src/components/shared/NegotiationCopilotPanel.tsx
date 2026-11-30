import { useMemo, useState } from 'react';
import { Sparkles, Copy, Check, ShieldAlert, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatINR } from '@/lib/utils';
import type { Bid, CropListing } from '@/types/domain';

interface Props {
  listing: CropListing;
  bids: Bid[];
}

export function NegotiationCopilotPanel({ listing, bids }: Props) {
  const sortedBids = useMemo(
    () => [...bids].filter((b) => b.status !== 'rejected').sort((a, b) => b.pricePerQuintal - a.pricePerQuintal),
    [bids]
  );

  const topBid = sortedBids[0];
  const secondBid = sortedBids[1];

  const estimatedFreightPerQtl = (terms: string) =>
    terms.toLowerCase().includes('farm-gate') || terms.toLowerCase().includes('farm gate') ? 0 : 65;

  const bestNetBid = useMemo(() => {
    if (sortedBids.length === 0) return null;
    return [...sortedBids].sort((a, b) => {
      const netA = a.totalAmount - estimatedFreightPerQtl(a.deliveryTerms) * a.quantityQuintals;
      const netB = b.totalAmount - estimatedFreightPerQtl(b.deliveryTerms) * b.quantityQuintals;
      return netB - netA;
    })[0];
  }, [sortedBids]);

  const suggestedTarget = topBid
    ? Math.round(topBid.pricePerQuintal * 1.03)
    : Math.round(listing.minAcceptablePrice * 1.08);

  const defaultDraft = topBid
    ? `Namaste ${topBid.buyerName}, thank you for your offer of ₹${topBid.pricePerQuintal.toLocaleString('en-IN')}/qtl for my ${listing.quantityQuintals} qtl Grade ${listing.qualityGrade} ${listing.cropName}. Because the lot is freshly cleaned and ready for immediate pickup, can we close at ₹${suggestedTarget.toLocaleString('en-IN')}/qtl with ${topBid.deliveryTerms.toLowerCase()}?`
    : `Hello buyers, my Grade ${listing.qualityGrade} ${listing.cropName} (${listing.quantityQuintals} qtl) is open for competitive bidding starting at ₹${listing.minAcceptablePrice.toLocaleString('en-IN')}/qtl.`;

  const [draft, setDraft] = useState(defaultDraft);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card className="border-[#BBF7D0] bg-gradient-to-b from-[#F4FBF6] to-white">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base text-[#14532D]">
            <Sparkles className="h-4 w-4 text-[#16A34A]" />
            AI Negotiation Copilot
          </CardTitle>
          <Badge variant="amber">Advisory Only</Badge>
        </div>
        <CardDescription>
          Compares net proceeds after delivery terms and drafts optional counter-messages.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {bestNetBid ? (
          <div className="rounded-lg border border-[#D4E9DA] bg-white p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#14532D] flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5 text-[#16A34A]" />
                Strongest Net Offer: {bestNetBid.buyerBusiness || bestNetBid.buyerName}
              </span>
              <span className="font-bold text-[#16A34A] tabular-nums">
                {formatINR(bestNetBid.pricePerQuintal)}/qtl
              </span>
            </div>
            <p className="text-[#4B6153]">
              Total Offer: <strong>{formatINR(bestNetBid.totalAmount)}</strong> • Est. Freight Deduction:{' '}
              <strong>
                {formatINR(
                  estimatedFreightPerQtl(bestNetBid.deliveryTerms) * bestNetBid.quantityQuintals
                )}
              </strong>{' '}
              • Est. Net Proceeds:{' '}
              <strong className="text-[#14532D]">
                {formatINR(
                  bestNetBid.totalAmount -
                    estimatedFreightPerQtl(bestNetBid.deliveryTerms) * bestNetBid.quantityQuintals
                )}
              </strong>
            </p>
            <p className="text-[#5A6E60]">
              Why attractive: {bestNetBid.pricePerQuintal > listing.minAcceptablePrice ? `+₹${bestNetBid.pricePerQuintal - listing.minAcceptablePrice}/qtl above your floor price` : 'Meets floor price'}
              {secondBid ? ` and ₹${bestNetBid.pricePerQuintal - secondBid.pricePerQuintal}/qtl ahead of next bid` : ''}. Delivery: {bestNetBid.deliveryTerms}.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[#CBE0D1] bg-white p-3 text-[#5A6E60]">
            Waiting for active buyer bids to compute net proceed comparisons.
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="font-semibold text-[#17231B]">
              Editable Negotiation Message Draft
            </label>
            <button
              type="button"
              onClick={() => setDraft(defaultDraft)}
              className="text-[11px] font-medium text-[#16A34A] hover:underline"
            >
              Reset draft
            </button>
          </div>
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            className="text-xs"
          />
          <div className="flex items-center justify-between gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Message' : 'Copy Message'}
            </Button>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#617568]">
              <ShieldAlert className="h-3 w-3 text-[#F59E0B]" />
              Never auto-accepts bids
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
