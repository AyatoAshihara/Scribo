import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Spinner } from '../Spinner';

describe('Spinner Component', () => {
  it('renders spinner', () => {
    const { container } = render(<Spinner />);
    const spinner = container.querySelector('.sc-spinner');
    expect(spinner).toBeInTheDocument();
  });

  it('applies small size', () => {
    const { container } = render(<Spinner size="sm" />);
    const spinner = container.querySelector('.sc-spinner');
    expect(spinner).toHaveClass('w-5');
    expect(spinner).toHaveClass('h-5');
  });

  it('applies medium size by default', () => {
    const { container } = render(<Spinner />);
    const spinner = container.querySelector('.sc-spinner');
    expect(spinner).toHaveClass('w-8');
    expect(spinner).toHaveClass('h-8');
  });

  it('applies large size', () => {
    const { container } = render(<Spinner size="lg" />);
    const spinner = container.querySelector('.sc-spinner');
    expect(spinner).toHaveClass('w-12');
    expect(spinner).toHaveClass('h-12');
  });

  it('renders 4 circles', () => {
    const { container } = render(<Spinner />);
    const circles = container.querySelectorAll('.sc-spinner-circle');
    expect(circles).toHaveLength(4);
  });

  it('has default aria-label', () => {
    const { container } = render(<Spinner />);
    const spinner = container.querySelector('.sc-spinner');
    expect(spinner).toHaveAttribute('aria-label', '読み込み中...');
  });

  it('uses custom aria-label', () => {
    const { container } = render(
      <Spinner aria-label="Loading..." />
    );
    const spinner = container.querySelector('.sc-spinner');
    expect(spinner).toHaveAttribute('aria-label', 'Loading...');
  });

  it('applies custom className', () => {
    const { container } = render(<Spinner className="custom-spinner" />);
    const spinner = container.querySelector('.sc-spinner');
    expect(spinner).toHaveClass('custom-spinner');
  });

  it('has display flex for inline-flex layout', () => {
    const { container } = render(<Spinner />);
    const spinner = container.querySelector('.sc-spinner');
    expect(spinner).toHaveClass('inline-flex');
    expect(spinner).toHaveClass('items-center');
    expect(spinner).toHaveClass('justify-center');
  });

  it('circles have animation applied', () => {
    const { container } = render(<Spinner />);
    const circles = container.querySelectorAll('.sc-spinner-circle');
    circles.forEach((circle) => {
      const style = circle.getAttribute('style');
      expect(style).toContain('animation');
      expect(style).toContain('scSpinnerPulse');
    });
  });

  it('circles have staggered animation delays', () => {
    const { container } = render(<Spinner />);
    const circles = Array.from(
      container.querySelectorAll('.sc-spinner-circle')
    );

    circles.forEach((circle, index) => {
      const style = circle.getAttribute('style');
      const expectedDelay = index * 0.05;
      expect(style).toContain(`${expectedDelay}s infinite`);
    });
  });

  it('circles positioned around center', () => {
    const { container } = render(<Spinner />);
    const circles = container.querySelectorAll('.sc-spinner-circle');
    
    circles.forEach((circle) => {
      const style = circle.getAttribute('style');
      expect(style).toContain('position: absolute');
      expect(style).toContain('transform');
      expect(style).toContain('width: 4px');
      expect(style).toContain('height: 4px');
    });
  });

  it('all size variants render correctly', () => {
    const { rerender, container } = render(<Spinner size="sm" />);
    expect(container.querySelector('.sc-spinner')).toHaveClass('w-5');

    rerender(<Spinner size="md" />);
    expect(container.querySelector('.sc-spinner')).toHaveClass('w-8');

    rerender(<Spinner size="lg" />);
    expect(container.querySelector('.sc-spinner')).toHaveClass('w-12');
  });
});
