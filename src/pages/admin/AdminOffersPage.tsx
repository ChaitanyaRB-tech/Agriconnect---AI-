import { Tag, Sparkles } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatINR } from '@/lib/utils';

export function AdminOffersPage() {
  const { equipment, upsertEquipmentProduct } = useApp();
  const { toast } = useToast();

  const toggleSponsor = (id: string) => {
    const item = equipment.find((e) => e.id === id);
    if (!item) return;
    const nextSponsored = !item.isSponsoredOffer;
    upsertEquipmentProduct({
      ...item,
      isSponsoredOffer: nextSponsored,
      sponsorTag: nextSponsored ? item.sponsorTag || 'Company Sponsored Deal' : '',
      discountPercent: nextSponsored ? Math.max(15, item.discountPercent) : item.discountPercent,
    });
    toast({
      title: nextSponsored ? 'Sponsored Offer Activated' : 'Removed from Sponsored Deals',
      description: item.name,
      variant: 'success',
    });
  };

  return (
    <PortalLayout allowedRole="admin">
      <div className="space-y-6">
        <div>
          <Badge variant="amber">Partner Agri-Brand Promotions</Badge>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
            Company-Sponsored Offers & Reward Deals
          </h1>
          <p className="text-sm text-[#55695C]">
            Configure exclusive farmer discounts and loyalty point redemption caps on seeds, tools, and equipment.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {equipment.map((item) => (
            <Card
              key={item.id}
              className={item.isSponsoredOffer ? 'border-amber-200 bg-amber-50/30' : ''}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Tag className="h-4 w-4 text-[#F59E0B]" />
                    {item.name}
                  </CardTitle>
                  <Badge variant={item.isSponsoredOffer ? 'amber' : 'muted'}>
                    {item.isSponsoredOffer ? 'SPONSORED DEAL' : 'STANDARD'}
                  </Badge>
                </div>
                <CardDescription>
                  {item.brand} • {item.sponsorTag || 'Standard Catalog Item'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-[#14532D]">
                    {formatINR(item.price)} ({item.discountPercent}% off)
                  </p>
                  <p className="text-xs text-[#5A6E60]">
                    Max {item.maxPointsRedeemable} pts redeemable (₹{item.pointsValueInr} value)
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={item.isSponsoredOffer ? 'outline' : 'amber'}
                  onClick={() => toggleSponsor(item.id)}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {item.isSponsoredOffer ? 'Remove Sponsor Tag' : 'Feature as Sponsored'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}
