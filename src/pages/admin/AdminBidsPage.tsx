import { Gavel } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { formatDateTime, formatINR } from '@/lib/utils';

export function AdminBidsPage() {
  const { bids, listings } = useApp();

  return (
    <PortalLayout allowedRole="admin">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17231B]">
            Live Bid Monitoring & Audit
          </h1>
          <p className="text-sm text-[#55695C]">
            Real-time log of all competing buyer offers across open and finalized crop auctions.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Gavel className="h-4 w-4 text-[#16A34A]" />
              Order Book Stream ({bids.length} bids)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {bids.map((bid) => {
              const lot = listings.find((l) => l.id === bid.listingId);
              return (
                <div
                  key={bid.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-3.5 text-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#17231B]">
                        {bid.buyerBusiness || bid.buyerName}
                      </span>
                      <span className="text-[#5A6E60]">→</span>
                      <span className="font-medium text-[#14532D]">
                        {lot?.cropName || bid.listingId}
                      </span>
                      <Badge
                        variant={
                          bid.status === 'accepted' || bid.status === 'active'
                            ? 'default'
                            : bid.status === 'outbid'
                              ? 'amber'
                              : 'destructive'
                        }
                      >
                        {bid.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[#55695C]">
                      {bid.quantityQuintals} qtl • {bid.deliveryTerms} • {formatDateTime(bid.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display font-bold text-[#14532D]">
                      {formatINR(bid.pricePerQuintal)}/qtl
                    </p>
                    <p className="text-xs text-[#55695C]">Total {formatINR(bid.totalAmount)}</p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
