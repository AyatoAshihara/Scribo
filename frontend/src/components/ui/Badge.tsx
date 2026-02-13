import { forwardRef, type ReactNode, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'error' | 'warning' | 'neutral' | 'accent';
  children: ReactNode;
}

/**
 * Badge Component
 * 
 * A small label component for displaying status, categories, or tags.
 * 
 * Variants:
 * - success: Green background (#22C55E)
 * - error: Red background (#EF4444)
 * - warning: Yellow background (#EAB308)
 * - neutral: Gray background
 * - accent: Mint Green background (#10B981)
 */
const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'neutral', className, children, ...rest }, ref) => {
    const variantClasses = {
      success: 'sc-badge sc-badge-success',
      error: 'sc-badge sc-badge-error',
      warning: 'sc-badge sc-badge-warning',
      neutral: 'sc-badge sc-badge-neutral',
      accent: 'sc-badge sc-badge-accent',
    };

    return (
      <span
        ref={ref}
        className={cn(variantClasses[variant], className)}
        {...rest}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export { Badge, type BadgeProps };
