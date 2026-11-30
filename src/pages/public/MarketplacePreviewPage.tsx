import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Gavel, ShieldCheck, ArrowRight } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Input, SelectInput } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LiveIndicator } from '@/components/ui/skeleton';
import { useApp } from '@/store/AppContext';
import { formatINR } from '@/lib/utils';

export function MarketplacePreviewPage() {
  const { listings, currentUser } = useApp();
  const [query, setQuery] = useState('');
  const [grade, setGrade] = useState('ALL');
  const [category, setCategory] = useState('ALL');

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      const matchQ =
        !query ||
        l.cropName.toLowerCase().includes(query.toLowerCase()) ||
        l.location.toLowerCase().includes(query.toLowerCase()) ||
        l.state.toLowerCase().includes(query.toLowerCase());
      const matchGrade = grade === 'ALL' || l.qualityGrade === grade;
      const matchCat = category === 'ALL' || l.category === category;
      return matchQ && matchGrade && matchCat;
    });
  }, [listings, query, grade, category]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <LiveIndicator label="PUBLIC PREVIEW" />
              <span className="text-xs text-[#55695C]">Direct Farmer Lots</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
              AgriConnect Live Crop Marketplace
            </h1>
          </div>
          <Button asChild variant="forest" size="sm">
            <Link to={currentUser ? (currentUser.role === 'buyer' ? '/buyer/marketplace' : '/farmer/listings') : '/login'}>
              {currentUser ? 'Open Trading Terminal' : 'Sign In to Bid or List'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-4 grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-[#6B7F72]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search crop, district, or state..."
                className="pl-9"
              />
            </div>
            <SelectInput value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="ALL">All Categories</option>
              <option value="Grains">Grains</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Pulses">Pulses</option>
              <option value="Spices">Spices</option>
            </SelectInput>
            <SelectInput value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option value="ALL">All Grades</option>
              <option value="A">Grade A</option>
              <option value="B">Grade B</option>
              <option value="C">Grade C</option>
            </SelectInput>
          </CardContent>
        </Card>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-[#55695C]">
              No crop listings match your search filters. Try clearing filters.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((lot) => (
              <Card key={lot.id} className="overflow-hidden flex flex-col">
                <div className="relative h-44 bg-[#EEF4EF]">
                  <img
                    src={lot.imageUrls[0] || '/images/crop-grain.jpg'}
                    alt={lot.cropName}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <Badge variant={lot.status === 'open' ? 'default' : 'muted'}>
                      {lot.status.toUpperCase()}
                    </Badge>
                    <Badge variant="forest">Grade {lot.qualityGrade}</Badge>
                  </div>
                </div>
                <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-[#17231B]">
                        {lot.cropName}
                      </h3>
                      <span className="text-xs font-semibold text-[#14532D] tabular-nums">
                        {lot.quantityQuintals} qtl
                      </span>
                    </div>
                    <p className="text-xs text-[#55695C] flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#16A34A]" />
                      {lot.location}, {lot.state}
                    </p>
                    <p className="text-xs text-[#4A5E51] flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                      Farmer: {lot.farmerName}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#F8FAF7] border border-[#E6EFE8] p-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-[#55695C]">Min Price</p>
                      <p className="font-semibold tabular-nums">
                        {formatINR(lot.minAcceptablePrice)}/qtl
                      </p>
                    </div>
                    <div>
                      <p className="text-[#55695C]">Highest Bid</p>
                      <p className="font-bold text-[#16A34A] tabular-nums">
                        {lot.highestBid > 0 ? `${formatINR(lot.highestBid)}/qtl` : 'No bids yet'}
                      </p>
                    </div>
                  </div>

                  <Button asChild size="sm" variant={lot.status === 'open' ? 'default' : 'outline'} className="w-full">
                    <Link to={currentUser?.role === 'buyer' ? `/buyer/bidding/${lot.id}` : '/login'}>
                      <Gavel className="h-3.5 w-3.5" />
                      {lot.status === 'open' ? 'Join Live Bidding' : 'View Closed Lot'}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
