import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, ArrowUpRight, Gavel } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { formatDateTime, formatINR } from '@/lib/utils';

export function BuyerMyBidsPage() {
  const { currentUser, bids, listings } = useApp();
  const [statusFilter, setStatusFilter] = useState('ALL');

  const myBids = useMemo(
    () =>
      bids
        .filter((b) => b.buyerId === currentUser?.id)
        .filter((b) => statusFilter === 'ALL' || b.status === statusFilter),
    [bids, currentUser?.id, statusFilter]
  );

  const badgeVariant = (status: string) => {
    if (status === 'accepted' || status === 'active') return 'default';
    if (status === 'outbid') return 'amber';
    if (status === 'rejected') return 'destructive';
    return 'muted';
  };

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">My Placed Bids</h1>
            <p className="text-sm text-[#55695C]">
              Track active leading bids, outbid alerts, and accepted offers across all crop auctions.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'active', 'outbid', 'accepted', 'rejected'].map((st) => (
              <Button
                key={st}
                size="sm"
                variant={statusFilter === st ? 'forest' : 'outline'}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'ALL' ? 'All Bids' : st.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>

        {myBids.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-14 text-center">
              <GitCompareArrows className="h-10 w-10 text-[#8AA091]" />
              <p className="mt-3 font-semibold text-[#17231B]">No bids found in this view</p>
              <Button asChild className="mt-4">
                <Link to="/buyer/marketplace">Browse Open Crop Lots</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bid Ledger ({myBids.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {myBids.map((bid) => {
                const lot = listings.find((l) => l.id === bid.listingId);
                return (
                  <div
                    key={bid.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-[#17231B]">
                          {lot?.cropName || 'Crop Lot'} ({lot?.district || 'India'})
                        </p>
                        <Badge variant={badgeVariant(bid.status)}>{bid.status.toUpperCase()}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-[#55695C]">
                        Offered {bid.quantityQuintals} qtl • {bid.deliveryTerms} •{' '}
                        {formatDateTime(bid.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-display text-base font-bold text-[#14532D]">
                          {formatINR(bid.pricePerQuintal)}/qtl
                        </p>
                        <p className="text-xs text-[#55695C]">Total {formatINR(bid.totalAmount)}</p>
                      </div>
                      {lot && lot.status === 'open' && (
                        <Button asChild size="sm" variant={bid.status === 'outbid' ? 'amber' : 'outline'}>
                          <Link to={`/buyer/bidding/${lot.id}`}>
                            <Gavel className="h-3.5 w-3.5" />
                            {bid.status === 'outbid' ? 'Counter Bid' : 'View Room'}
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}
      </div>
    </PortalLayout>
  );
}
