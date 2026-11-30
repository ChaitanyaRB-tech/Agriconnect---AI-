import { CheckCircle2, ShieldCheck, Star, AlertCircle, UserCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { computeTrustMetrics } from '@/lib/utils';
import type { Profile, Transaction, UserReview } from '@/types/domain';

interface Props {
  profile: Profile;
  transactions: Transaction[];
  reviews: UserReview[];
  compact?: boolean;
}

export function TrustVerificationCard({ profile, transactions, reviews, compact = false }: Props) {
  const m = computeTrustMetrics(profile, transactions, reviews);

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {m.platformVerified ? (
          <Badge variant="default">
            <ShieldCheck className="h-3 w-3" />
            Platform Verified
          </Badge>
        ) : (
          <Badge variant="muted">Standard Member</Badge>
        )}
        {m.verifiedContact && (
          <Badge variant="outline">
            <UserCheck className="h-3 w-3 text-[#16A34A]" />
            Contact Verified
          </Badge>
        )}
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-900 border border-amber-200">
          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
          {m.averageRating} ({m.reviewCount || 1} reviews)
        </span>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
            Trust & Verification Profile
          </CardTitle>
          {m.platformVerified ? (
            <Badge variant="default">Platform Verified</Badge>
          ) : (
            <Badge variant="amber">Verification Pending</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-[#55695C]">Profile Completeness</span>
            <span className="font-semibold text-[#14532D] tabular-nums">
              {m.profileCompleteness}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6EFE8]">
            <div
              className="h-full rounded-full bg-[#16A34A] transition-all"
              style={{ width: `${m.profileCompleteness}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
          <div className="rounded-lg border border-[#E6EFE8] bg-[#F8FAF7] p-2.5">
            <p className="text-[#55695C]">Verified Contact</p>
            <p className="mt-0.5 flex items-center gap-1 font-semibold text-[#17231B]">
              {m.verifiedContact ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> Verified Mobile/Email
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5 text-[#F59E0B]" /> Unverified
                </>
              )}
            </p>
          </div>
          <div className="rounded-lg border border-[#E6EFE8] bg-[#F8FAF7] p-2.5">
            <p className="text-[#55695C]">Completed Trades</p>
            <p className="mt-0.5 font-semibold text-[#17231B] tabular-nums">
              {m.completedTransactions} settled • {m.cancelledCount} cancelled
            </p>
          </div>
          <div className="rounded-lg border border-[#E6EFE8] bg-[#F8FAF7] p-2.5">
            <p className="text-[#55695C]">
              {profile.role === 'buyer' ? 'Payment Completion' : 'Fulfillment Rating'}
            </p>
            <p className="mt-0.5 font-semibold text-[#14532D] tabular-nums">
              {profile.role === 'buyer' ? `${m.paymentCompletionRate}% on-time` : `${m.averageRating} / 5.0`}
            </p>
          </div>
          <div className="rounded-lg border border-[#E6EFE8] bg-[#F8FAF7] p-2.5">
            <p className="text-[#55695C]">Peer Feedback</p>
            <p className="mt-0.5 flex items-center gap-1 font-semibold text-[#17231B] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              {m.averageRating} ({m.reviewCount} reviews)
            </p>
          </div>
        </div>

        <p className="rounded-lg bg-[#F1F7F2] px-3 py-2 text-[11px] text-[#475E4E]">
          <strong>Transparency Note:</strong> Platform Verification reflects AgriConnect AI contact
          and trade history checks—it is distinct from government eKYC or Agmark certification.
        </p>
      </CardContent>
    </Card>
  );
}
