import { useState } from 'react';
import { Wheat, ShieldCheck, XCircle, CheckCircle2 } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SelectInput } from '@/components/ui/input';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatDate, formatINR } from '@/lib/utils';

export function AdminListingsPage() {
  const { listings, updateListingStatus } = useApp();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState('ALL');

  const visible = listings.filter(
    (l) => statusFilter === 'ALL' || l.status === statusFilter
  );

  return (
    <PortalLayout allowedRole="admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">
              Crop Listing Moderation
            </h1>
            <p className="text-sm text-[#55695C]">
              Inspect listed produce, floor prices, bid activity, and listing lifecycle states.
            </p>
          </div>
          <SelectInput
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-44"
          >
            <option value="ALL">All Statuses</option>
            <option value="open">Open</option>
            <option value="sold">Sold</option>
            <option value="closed">Closed</option>
            <option value="cancelled">Cancelled</option>
          </SelectInput>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wheat className="h-4 w-4 text-[#16A34A]" />
              Platform Crop Lots ({visible.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {visible.map((lot) => (
              <div
                key={lot.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[#17231B]">
                      {lot.cropName} — {lot.variety}
                    </p>
                    <Badge variant="outline">Grade {lot.qualityGrade}</Badge>
                    <Badge
                      variant={
                        lot.status === 'open'
                          ? 'default'
                          : lot.status === 'sold'
                            ? 'forest'
                            : 'muted'
                      }
                    >
                      {lot.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#55695C]">
                    Farmer: {lot.farmerName} • {lot.district}, {lot.state} • {lot.quantityQuintals} qtl •
                    Floor {formatINR(lot.minAcceptablePrice)}/qtl • Harvest {formatDate(lot.harvestDate)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-2 text-xs font-semibold text-[#14532D]">
                    {lot.bidCount} bids • Top {formatINR(lot.highestBid || lot.minAcceptablePrice)}
                  </span>
                  {lot.status === 'open' && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        updateListingStatus(lot.id, 'closed');
                        toast({ title: 'Listing Closed by Admin', variant: 'warning' });
                      }}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Close Lot
                    </Button>
                  )}
                  {lot.status === 'closed' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateListingStatus(lot.id, 'open');
                        toast({ title: 'Listing Reopened', variant: 'success' });
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                      Reopen
                    </Button>
                  )}
                  {lot.status === 'sold' && (
                    <Badge variant="default">
                      <ShieldCheck className="h-3 w-3" />
                      Trade Finalized
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
