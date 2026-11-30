import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Gavel, Eye, MapPin } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { formatDate, formatINR } from '@/lib/utils';

export function FarmerListingsPage() {
  const { currentUser, listings, updateListingStatus } = useApp();
  const [filter, setFilter] = useState<'all' | 'open' | 'sold' | 'closed'>('all');

  const myListings = listings
    .filter((l) => l.farmerId === currentUser?.id)
    .filter((l) => filter === 'all' || l.status === filter);

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">My Crop Listings</h1>
            <p className="text-xs text-[#55695C]">
              Manage your posted harvests, monitor bid counts, and enter live auctions.
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/farmer/listings/new">
              <PlusCircle className="h-4 w-4" />
              Create New Listing
            </Link>
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'open', 'sold', 'closed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === tab
                  ? 'bg-[#14532D] text-white'
                  : 'bg-white border border-[#DCE6DF] text-[#394E40] hover:bg-[#F1F6F2]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {myListings.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[#17231B]">No crop listings in this view.</p>
              <Button asChild size="sm">
                <Link to="/farmer/listings/new">List Your First Crop Free</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {myListings.map((lot) => (
              <Card key={lot.id} className="overflow-hidden">
                <div className="grid sm:grid-cols-12">
                  <div className="sm:col-span-4 h-40 sm:h-auto bg-[#EEF4EF]">
                    <img
                      src={lot.imageUrls[0] || '/images/crop-grain.jpg'}
                      alt={lot.cropName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-8 p-4 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={lot.status === 'open' ? 'default' : lot.status === 'sold' ? 'forest' : 'muted'}>
                          {lot.status.toUpperCase()}
                        </Badge>
                        <span className="text-xs font-medium text-[#55695C]">
                          Grade {lot.qualityGrade} • {lot.quantityQuintals} qtl
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-[#17231B]">
                        {lot.cropName}
                      </h3>
                      <p className="text-xs text-[#55695C] flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#16A34A]" />
                        {lot.location} • Harvested {formatDate(lot.harvestDate)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#F8FAF7] border border-[#E6EFE8] p-2.5 text-xs">
                      <div>
                        <p className="text-[#55695C]">Min Price</p>
                        <p className="font-semibold tabular-nums">
                          {formatINR(lot.minAcceptablePrice)}/qtl
                        </p>
                      </div>
                      <div>
                        <p className="text-[#55695C]">Highest Bid ({lot.bidCount})</p>
                        <p className="font-bold text-[#16A34A] tabular-nums">
                          {lot.highestBid > 0 ? `${formatINR(lot.highestBid)}/qtl` : 'None yet'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button asChild size="sm" className="flex-1">
                        <Link to={`/farmer/bidding/${lot.id}`}>
                          <Gavel className="h-3.5 w-3.5" />
                          Live Bids ({lot.bidCount})
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link to={`/farmer/listings/${lot.id}`}>
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Link>
                      </Button>
                      {lot.status === 'open' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => updateListingStatus(lot.id, 'closed')}
                        >
                          Close
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
