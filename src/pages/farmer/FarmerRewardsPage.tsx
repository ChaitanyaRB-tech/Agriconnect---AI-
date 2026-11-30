import { Link } from 'react-router-dom';
import { Award, Wrench, CheckCircle2, Info } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { formatDateTime } from '@/lib/utils';

export function FarmerRewardsPage() {
  const { currentUser, rewards } = useApp();
  const myRewards = rewards.filter((r) => r.farmerId === currentUser?.id);

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">
              Farmer Rewards & Loyalty Credits
            </h1>
            <p className="text-xs text-[#55695C]">
              Earn loyalty credits for profile completeness, crop listings, and completed trades.
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/farmer/equipment">
              <Wrench className="h-4 w-4" />
              Redeem in Equipment Marketplace
            </Link>
          </Button>
        </div>

        <div className="grid gap-5 md:grid-cols-12">
          <Card className="md:col-span-5 bg-[#14532D] text-white border-0">
            <CardContent className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-[#DCFCE7]">
                  Available Loyalty Balance
                </span>
                <Award className="h-6 w-6 text-[#F59E0B]" />
              </div>
              <p className="font-display text-4xl font-extrabold tabular-nums">
                {(currentUser?.rewardPoints ?? 0).toLocaleString('en-IN')}{' '}
                <span className="text-lg font-medium text-[#DCFCE7]">pts</span>
              </p>
              <p className="text-xs text-[#DCFCE7]/90">
                1 Loyalty Point = ₹1 discount credit on eligible agricultural tools, seeds, and sponsored deals.
              </p>
              <div className="rounded-lg bg-white/10 p-3 text-[11px] flex items-start gap-2">
                <Info className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>
                  Important: Reward points are platform loyalty credits for input discounts only—not loans or cash credit.
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">How Farmers Earn Loyalty Points</CardTitle>
              <CardDescription>Duplicate reward issuance is blocked automatically</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2.5 sm:grid-cols-2 text-xs">
              {[
                { label: 'Free Registration Bonus', pts: '+250 pts' },
                { label: 'Digital Profile Completion', pts: '+400 pts' },
                { label: 'Publishing a Crop Listing', pts: '+150 pts' },
                { label: 'Completing a Verified Sale', pts: '+350 pts' },
                { label: 'AI Quality / Accuracy Bonus', pts: '+500 pts' },
              ].map((rule) => (
                <div
                  key={rule.label}
                  className="flex items-center justify-between rounded-lg border border-[#E2EBE4] bg-[#F8FAF7] px-3 py-2.5"
                >
                  <span className="flex items-center gap-1.5 font-medium text-[#17231B]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                    {rule.label}
                  </span>
                  <Badge variant="default">{rule.pts}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Loyalty Points Ledger</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {myRewards.length === 0 ? (
              <p className="text-xs text-[#55695C]">No reward activity yet.</p>
            ) : (
              myRewards.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-lg border border-[#E6EFE8] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#17231B]">{r.description}</p>
                    <p className="text-[11px] text-[#55695C]">{formatDateTime(r.createdAt)}</p>
                  </div>
                  <span
                    className={`font-display text-sm font-bold tabular-nums ${
                      r.points >= 0 ? 'text-[#16A34A]' : 'text-red-600'
                    }`}
                  >
                    {r.points >= 0 ? `+${r.points}` : r.points} pts
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
