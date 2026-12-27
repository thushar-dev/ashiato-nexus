// Render the shared brand mark for public and signed-in layouts.
import { BRAND } from '@/config/brand';
import { cn } from '@/lib/utils';

interface BrandMarkProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, inverted = false, className }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9"
          fill={inverted ? '#10202C' : '#172B3A'}
          stroke={inverted ? 'rgba(157,191,193,0.28)' : 'rgba(23,43,58,0.16)'}
        />
        <path
          d="M9 24.5L14.5 14.5L20.5 19.5L26.5 10.5"
          stroke="#9DBFC1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="24.5" r="2.3" fill="#FCFBF7" />
        <circle cx="14.5" cy="14.5" r="2.3" fill="#2D968A" />
        <circle cx="20.5" cy="19.5" r="2.3" fill="#2D968A" />
        <circle cx="26.5" cy="10.5" r="2.6" fill="#E8D98B" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'text-[15px] font-bold tracking-[0.14em]',
              inverted ? 'text-[#FCFBF7]' : 'text-[var(--text-primary)]',
            )}
          >
            {BRAND.name}
          </span>
          <span
            className={cn(
              'mt-1 text-[10px] font-medium tracking-[0.04em]',
              inverted ? 'text-[#9DBFC1]' : 'text-[var(--text-muted)]',
            )}
          >
            {BRAND.subtitle}
          </span>
        </span>
      )}
    </span>
  );
}
