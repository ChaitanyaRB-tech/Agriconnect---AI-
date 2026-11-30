import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]',
        forest: 'bg-[#14532D] text-white',
        amber: 'bg-amber-100 text-amber-900 border border-amber-200',
        outline: 'border border-[#D5E2D8] text-[#354B3D] bg-white',
        destructive: 'bg-red-50 text-red-700 border border-red-200',
        blue: 'bg-sky-50 text-sky-800 border border-sky-200',
        muted: 'bg-[#EEF3EF] text-[#4E6154]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
