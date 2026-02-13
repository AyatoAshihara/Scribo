import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../StatusBadge';

describe('StatusBadge Component', () => {
  it('renders completed design status', () => {
    render(<StatusBadge type="design" completed={true} />);
    const badge = screen.getByText('✓');
    expect(badge).toBeInTheDocument();
    expect(screen.getByText('Design')).toBeInTheDocument();
  });

  it('renders incomplete design status', () => {
    render(<StatusBadge type="design" completed={false} />);
    const badge = screen.getByText('○');
    expect(badge).toBeInTheDocument();
    expect(screen.getByText('Design')).toBeInTheDocument();
  });

  it('renders completed answer status', () => {
    render(<StatusBadge type="answer" completed={true} />);
    expect(screen.getByText('✓')).toBeInTheDocument();
    expect(screen.getByText('Answer')).toBeInTheDocument();
  });

  it('renders incomplete answer status', () => {
    render(<StatusBadge type="answer" completed={false} />);
    expect(screen.getByText('○')).toBeInTheDocument();
    expect(screen.getByText('Answer')).toBeInTheDocument();
  });

  it('renders completed result status', () => {
    render(<StatusBadge type="result" completed={true} />);
    expect(screen.getByText('✓')).toBeInTheDocument();
    expect(screen.getByText('Result')).toBeInTheDocument();
  });

  it('renders incomplete result status', () => {
    render(<StatusBadge type="result" completed={false} />);
    expect(screen.getByText('○')).toBeInTheDocument();
    expect(screen.getByText('Result')).toBeInTheDocument();
  });

  it('shows success variant when completed', () => {
    const { container } = render(<StatusBadge type="design" completed={true} />);
    const badge = container.querySelector('.sc-badge');
    expect(badge).toHaveClass('sc-badge-success');
  });

  it('shows neutral variant when incomplete', () => {
    const { container } = render(<StatusBadge type="design" completed={false} />);
    const badge = container.querySelector('.sc-badge');
    expect(badge).toHaveClass('sc-badge-neutral');
  });

  it('applies custom className', () => {
    const { container } = render(
      <StatusBadge
        type="design"
        completed={true}
        className="custom-status"
      />
    );
    const badge = container.querySelector('.sc-badge');
    expect(badge).toHaveClass('custom-status');
  });

  it('toggles between completed and incomplete', () => {
    const { rerender } = render(
      <StatusBadge type="design" completed={true} />
    );
    expect(screen.getByText('✓')).toBeInTheDocument();

    rerender(<StatusBadge type="design" completed={false} />);
    expect(screen.getByText('○')).toBeInTheDocument();

    rerender(<StatusBadge type="design" completed={true} />);
    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('displays checkmark for all completed types', () => {
    const { rerender } = render(
      <StatusBadge type="design" completed={true} />
    );
    expect(screen.getByText('✓')).toBeInTheDocument();

    rerender(<StatusBadge type="answer" completed={true} />);
    expect(screen.getByText('✓')).toBeInTheDocument();

    rerender(<StatusBadge type="result" completed={true} />);
    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('displays circle for all incomplete types', () => {
    const { rerender } = render(
      <StatusBadge type="design" completed={false} />
    );
    expect(screen.getByText('○')).toBeInTheDocument();

    rerender(<StatusBadge type="answer" completed={false} />);
    expect(screen.getByText('○')).toBeInTheDocument();

    rerender(<StatusBadge type="result" completed={false} />);
    expect(screen.getByText('○')).toBeInTheDocument();
  });
});
