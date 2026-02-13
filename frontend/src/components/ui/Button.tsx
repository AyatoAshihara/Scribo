import { forwardRef, type ReactNode, type ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

/**
 * Button Component
 * 
 * Variants:
 * - primary: Mint Green background (#10B981)
 * - secondary: Border style
 * - ghost: Transparent background
 * - danger: Red background
 * 
 * Sizes: sm, md (default), lg
 * 
 * Animations: opacity + transform (baseline-ui compliant, ≤200ms)
 * Focus: focus-visible outline (keyboard accessible)
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className, disabled, children, ...rest }, ref) => {
    const variantClasses = {
      primary: 'sc-btn sc-btn-primary',
      secondary: 'sc-btn sc-btn-secondary',
      ghost: 'sc-btn sc-btn-ghost',
      danger: 'sc-btn sc-btn-danger',
    };

    const sizeClasses = {
      sm: 'sc-btn-sm',
      md: '', // default padding
      lg: 'sc-btn-lg',
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(variantClasses[variant], sizeClasses[size], className)}
        {...rest}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, type ButtonProps };
