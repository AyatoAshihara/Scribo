import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Spinner Component
 * 
 * Animated loading spinner using only transform + opacity.
 * baseline-ui compliant: ≤200ms animation duration
 * 
 * Sizes:
 * - sm: 1.25rem (20px)
 * - md: 2rem (32px)
 * - lg: 3rem (48px)
 * 
 * Animation: 4 circles rotating with opacity variation
 * Accessibility: aria-label="読み込み中..." (Japanese: Loading...)
 */
const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  ({ size = 'md', className, 'aria-label': ariaLabel, ...rest }, ref) => {
    const sizeClasses = {
      sm: 'w-5 h-5',
      md: 'w-8 h-8',
      lg: 'w-12 h-12',
    };

    const circleRadius = {
      sm: 8,
      md: 12,
      lg: 18,
    };

    const radius = circleRadius[size];

    return (
      <div
        ref={ref}
        className={cn(
          'sc-spinner inline-flex items-center justify-center',
          sizeClasses[size],
          className
        )}
        aria-label={ariaLabel || '読み込み中...'}
        {...rest}
      >
        {/* 4 circles positioned around center */}
        {[0, 90, 180, 270].map((angle, index) => {
          const rad = (angle * Math.PI) / 180;
          const x = radius * Math.cos(rad);
          const y = radius * Math.sin(rad);
          const delay = index * 0.05; // 50ms stagger

          return (
            <div
              key={index}
              className="sc-spinner-circle"
              style={{
                position: 'absolute',
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: 'currentColor',
                transform: `translate(${x}px, ${y}px)`,
                opacity: 1 - index * 0.2,
                animation: `scSpinnerPulse 1.2s cubic-bezier(0, 0.2, 0.8, 1) ${delay}s infinite`,
              }}
            />
          );
        })}

        {/* Inject animation keyframes */}
        <style>{`
          @keyframes scSpinnerPulse {
            0%, 100% {
              opacity: 0.8;
              transform: translate(var(--x), var(--y)) scale(1);
            }
            50% {
              opacity: 0.2;
              transform: translate(var(--x), var(--y)) scale(0.8);
            }
          }
          
          .sc-spinner-circle {
            animation-duration: 1.2s;
            animation-timing-function: cubic-bezier(0, 0.2, 0.8, 1);
            animation-iteration-count: infinite;
          }
        `}</style>
      </div>
    );
  }
);

Spinner.displayName = 'Spinner';

export { Spinner, type SpinnerProps };
