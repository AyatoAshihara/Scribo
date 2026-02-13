import { forwardRef, type ReactNode, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'compact';
  children: ReactNode;
}

interface CardPartProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/**
 * Card Component
 * 
 * A flexible container component with structured parts.
 * 
 * Variants:
 * - default: Normal padding (var(--space-6))
 * - compact: Reduced padding (var(--space-4))
 * 
 * Parts:
 * - Card: Container
 * - CardHeader: Header section
 * - CardTitle: Title text
 * - CardDescription: Description text
 * - CardBody: Body section
 * - CardFooter: Footer section
 */

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ variant = 'default', className, children, ...rest }, ref) => {
    const variantClass = variant === 'compact' ? 'sc-card-compact' : '';

    return (
      <div
        ref={ref}
        className={cn('sc-card', variantClass, className)}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

const CardHeader = forwardRef<HTMLDivElement, CardPartProps>(
  ({ className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn('sc-card-header', className)}
      {...rest}
    >
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

const CardTitle = forwardRef<HTMLDivElement, CardPartProps>(
  ({ className, children, ...rest }, ref) => (
    <h2
      ref={ref}
      className={cn('sc-card-title', className)}
      {...rest}
    >
      {children}
    </h2>
  )
);

CardTitle.displayName = 'CardTitle';

const CardDescription = forwardRef<HTMLDivElement, CardPartProps>(
  ({ className, children, ...rest }, ref) => (
    <p
      ref={ref}
      className={cn('sc-card-text', className)}
      {...rest}
    >
      {children}
    </p>
  )
);

CardDescription.displayName = 'CardDescription';

const CardBody = forwardRef<HTMLDivElement, CardPartProps>(
  ({ className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn('sc-card-body', className)}
      {...rest}
    >
      {children}
    </div>
  )
);

CardBody.displayName = 'CardBody';

const CardFooter = forwardRef<HTMLDivElement, CardPartProps>(
  ({ className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn('sc-card-footer', className)}
      {...rest}
    >
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardBody,
  CardFooter,
  type CardProps,
  type CardPartProps,
};
