import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse rounded-lg bg-[#E6EFE8]', className)} />
  );
}

export function LiveIndicator({ label = 'LIVE' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#14532D] border border-[#BBF7D0]">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#16A34A] opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
      </span>
      {label}
    </span>
  );
}
