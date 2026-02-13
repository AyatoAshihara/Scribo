import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '../Badge';

describe('Badge Component', () => {
  it('renders badge with children', () => {
    render(<Badge>Success</Badge>);
    expect(screen.getByText('Success')).toBeInTheDocument();
  });

  it('applies neutral variant by default', () => {
    render(<Badge>Neutral</Badge>);
    const badge = screen.getByText('Neutral');
    expect(badge).toHaveClass('sc-badge');
    expect(badge).toHaveClass('sc-badge-neutral');
  });

  it('applies success variant', () => {
    render(<Badge variant="success">Success</Badge>);
    const badge = screen.getByText('Success');
    expect(badge).toHaveClass('sc-badge-success');
  });

  it('applies error variant', () => {
    render(<Badge variant="error">Error</Badge>);
    const badge = screen.getByText('Error');
    expect(badge).toHaveClass('sc-badge-error');
  });

  it('applies warning variant', () => {
    render(<Badge variant="warning">Warning</Badge>);
    const badge = screen.getByText('Warning');
    expect(badge).toHaveClass('sc-badge-warning');
  });

  it('applies accent variant', () => {
    render(<Badge variant="accent">Accent</Badge>);
    const badge = screen.getByText('Accent');
    expect(badge).toHaveClass('sc-badge-accent');
  });

  it('is a span element', () => {
    render(<Badge>Span test</Badge>);
    const badge = screen.getByText('Span test');
    expect(badge.tagName).toBe('SPAN');
  });

  it('applies custom className', () => {
    render(<Badge className="custom-badge">Custom</Badge>);
    const badge = screen.getByText('Custom');
    expect(badge).toHaveClass('custom-badge');
  });

  it('merges custom className with variant', () => {
    render(
      <Badge variant="success" className="custom-style">
        Styled
      </Badge>
    );
    const badge = screen.getByText('Styled');
    expect(badge).toHaveClass('sc-badge-success');
    expect(badge).toHaveClass('custom-style');
  });

  it('renders multiple variants correctly', () => {
    const { rerender } = render(
      <div>
        <Badge variant="success">Success</Badge>
        <Badge variant="error">Error</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="neutral">Neutral</Badge>
        <Badge variant="accent">Accent</Badge>
      </div>
    );

    expect(screen.getByText('Success')).toHaveClass('sc-badge-success');
    expect(screen.getByText('Error')).toHaveClass('sc-badge-error');
    expect(screen.getByText('Warning')).toHaveClass('sc-badge-warning');
    expect(screen.getByText('Neutral')).toHaveClass('sc-badge-neutral');
    expect(screen.getByText('Accent')).toHaveClass('sc-badge-accent');
  });
});
