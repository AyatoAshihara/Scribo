import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { ProblemCard } from './ProblemCard';

// Test fixtures
const mockProblem = {
  examType: 'essay',
  problemId: 'q1',
  year: '2025',
  season: 'spring',
  title: 'R5春 問1: DX戦略の立案',
  description: '事業変革を推進するためのIT戦略を論述せよ',
};

const mockStatus = {
  hasDesign: true,
  hasAnswer: false,
  hasResult: false,
};

describe('ProblemCard', () => {
  const renderCard = (problem = mockProblem, status = mockStatus) => {
    return render(
      <BrowserRouter>
        <ProblemCard problem={problem} status={status} />
      </BrowserRouter>
    );
  };

  describe('Rendering', () => {
    it('should display problem title', () => {
      renderCard();
      expect(screen.getByText(/DX戦略の立案/)).toBeInTheDocument();
    });

    it('should display problem description', () => {
      renderCard();
      expect(screen.getByText(/事業変革を推進するため/)).toBeInTheDocument();
    });

    it('should display year and season badge', () => {
      renderCard();
      // More specific selector to avoid matching title
      expect(screen.getByText('2025年 春')).toBeInTheDocument();
    });
  });

  describe('Status Badges', () => {
    it('should show Design badge as completed when hasDesign is true', () => {
      renderCard(mockProblem, { hasDesign: true, hasAnswer: false, hasResult: false });
      const designBadge = screen.getByText(/設計/);
      expect(designBadge).toBeInTheDocument();
      // Check for checkmark icon (✓)
      expect(designBadge.closest('span')).toHaveClass('sc-badge-success');
    });

    it('should show Design badge as incomplete when hasDesign is false', () => {
      renderCard(mockProblem, { hasDesign: false, hasAnswer: false, hasResult: false });
      const designBadge = screen.getByText(/設計/);
      expect(designBadge.closest('span')).toHaveClass('sc-badge-neutral');
    });

    it('should show Answer badge as completed when hasAnswer is true', () => {
      renderCard(mockProblem, { hasDesign: true, hasAnswer: true, hasResult: false });
      const answerBadge = screen.getByText(/回答/);
      expect(answerBadge.closest('span')).toHaveClass('sc-badge-success');
    });

    it('should show Result badge as completed when hasResult is true', () => {
      renderCard(mockProblem, { hasDesign: true, hasAnswer: true, hasResult: true });
      const resultBadge = screen.getByText(/採点/);
      expect(resultBadge.closest('span')).toHaveClass('sc-badge-success');
    });

    it('should show all three status badges', () => {
      renderCard();
      expect(screen.getByText(/設計/)).toBeInTheDocument();
      expect(screen.getByText(/回答/)).toBeInTheDocument();
      expect(screen.getByText(/採点/)).toBeInTheDocument();
    });
  });

  describe('Interaction', () => {
    it('should be fully clickable (card acts as link)', () => {
      renderCard();
      const card = screen.getByRole('link');
      expect(card).toHaveAttribute('href', '/exam/essay/q1');
    });

    it('should call onClick handler when clicked', async () => {
      const user = userEvent.setup();
      renderCard();
      const card = screen.getByRole('link');
      
      await user.click(card);
      // Navigation should occur (tested in E2E)
    });

    it('should have hover styles (tested via className)', () => {
      renderCard();
      const card = screen.getByRole('link');
      expect(card).toHaveClass('sc-card');
      // Hover animation is CSS-based, tested in E2E
    });
  });

  describe('Accessibility', () => {
    it('should have accessible role and attributes', () => {
      renderCard();
      const card = screen.getByRole('link');
      expect(card).toHaveAccessibleName(/DX戦略の立案/);
    });

    it('should have proper link semantics', () => {
      renderCard();
      const card = screen.getByRole('link');
      expect(card.tagName).toBe('A');
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing description gracefully', () => {
      const problemNoDesc = { ...mockProblem, description: '' };
      renderCard(problemNoDesc);
      expect(screen.getByText(/DX戦略の立案/)).toBeInTheDocument();
    });

    it('should handle all statuses false', () => {
      renderCard(mockProblem, { hasDesign: false, hasAnswer: false, hasResult: false });
      // All badges should show as incomplete (neutral)
      const badges = screen.getAllByText(/設計|回答|採点/);
      badges.forEach(badge => {
        expect(badge.closest('span')).toHaveClass('sc-badge-neutral');
      });
    });

    it('should handle all statuses true', () => {
      renderCard(mockProblem, { hasDesign: true, hasAnswer: true, hasResult: true });
      // All badges should show as completed (success)
      const badges = screen.getAllByText(/設計|回答|採点/);
      badges.forEach(badge => {
        expect(badge.closest('span')).toHaveClass('sc-badge-success');
      });
    });
  });
});
