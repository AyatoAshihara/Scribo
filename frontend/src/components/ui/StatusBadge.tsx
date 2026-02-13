import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';
import { Badge } from './Badge';

interface StatusBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  type: 'design' | 'answer' | 'result';
  completed: boolean;
}

/**
 * StatusBadge Component
 * 
 * A specialized badge for displaying task/step status.
 * 
 * Shows:
 * - Checkmark (✓) when completed - Mint Green (#10B981)
 * - Circle (○) when incomplete - Gray
 * 
 * Types: design, answer, result
 * States: completed (true/false)
 */
const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ type, completed, className, ...rest }, ref) => {
    const typeLabels = {
      design: 'Design',
      answer: 'Answer',
      result: 'Result',
    };

    const icon = completed ? '✓' : '○';
    const variant = completed ? 'success' : 'neutral';
    const label = typeLabels[type];

    return (
      <Badge
        ref={ref}
        variant={variant}
        className={cn('sc-status-badge', className)}
        {...rest}
      >
        <span className="sc-status-badge-icon">{icon}</span>
        <span className="sc-status-badge-label">{label}</span>
      </Badge>
    );
  }
);

StatusBadge.displayName = 'StatusBadge';

export { StatusBadge, type StatusBadgeProps };
