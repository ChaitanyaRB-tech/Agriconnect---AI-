import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Profile, Transaction, TrustMetrics, UserReview } from '@/types/domain';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function computeTrustMetrics(
  profile: Profile,
  transactions: Transaction[],
  reviews: UserReview[]
): TrustMetrics {
  const userTx = transactions.filter(
    (t) => t.farmerId === profile.id || t.buyerId === profile.id
  );
  const completedTransactions = userTx.filter((t) => t.paymentStatus === 'paid').length;
  const cancelledCount = userTx.filter((t) => t.paymentStatus === 'refunded').length;
  const buyerTx = transactions.filter((t) => t.buyerId === profile.id);
  const paidBuyerTx = buyerTx.filter((t) => t.paymentStatus === 'paid').length;
  const paymentCompletionRate =
    buyerTx.length > 0 ? Math.round((paidBuyerTx / buyerTx.length) * 100) : 100;

  const userReviews = reviews.filter((r) => r.revieweeId === profile.id);
  const averageRating =
    userReviews.length > 0
      ? Number(
          (
            userReviews.reduce((acc, item) => acc + item.rating, 0) / userReviews.length
          ).toFixed(1)
        )
      : 4.8;

  return {
    profileCompleteness: profile.profileCompleteness,
    verifiedContact: profile.verifiedContact,
    platformVerified: profile.platformVerified,
    completedTransactions,
    cancelledCount,
    paymentCompletionRate,
    averageRating,
    reviewCount: userReviews.length,
  };
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
