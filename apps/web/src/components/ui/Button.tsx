// Used by CameraQrScanner.tsx, States.tsx, AdminAttendancePage.tsx and other modules.
import React from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] hover:brightness-110 shadow-sm',
  secondary:
    'bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-primary-hover)] shadow-sm',
  outline:
    'border border-[var(--gd-rim)] bg-[var(--gd-raised)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--gd-inner)] hover:text-[var(--text-primary)]',
  danger:
    'bg-[var(--danger)] text-white hover:opacity-90 shadow-sm',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs rounded-full gap-1.5',
  md: 'h-10 px-4 text-xs font-bold rounded-full gap-2',
  lg: 'h-11 px-5 text-sm font-bold rounded-full gap-2',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-150 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  ),
);

Button.displayName = 'Button';
