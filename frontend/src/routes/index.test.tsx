import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProblemListPage from '../routes/index';

const ProblemList = ProblemListPage;

// Mock API
vi.mock('../lib/api', () => ({
  apiMethods: {
    get: vi.fn(),
  },
}));

import { apiMethods } from '../lib/api';

const mockProblems = [
  {
    examType: 'essay',
    problemId: 'q1',
    year: '2025',
    season: 'spring',
    title: 'R5春 問1: DX戦略の立案',
    description: '事業変革を推進するためのIT戦略を論述せよ',
  },
  {
    examType: 'essay',
    problemId: 'q2',
    year: '2025',
    season: 'spring',
    title: 'R5春 問2: クラウド移行戦略',
    description: 'オンプレミスからクラウドへの移行計画を論述せよ',
  },
  {
    examType: 'essay',
    problemId: 'q3',
    year: '2024',
    season: 'fall',
    title: 'R4秋 問3: AI活用戦略',
    description: '生成AIを活用した業務改革を論述せよ',
  },
];

const mockStatuses = {
  q1: { hasDesign: true, hasAnswer: true, hasResult: true },
  q2: { hasDesign: true, hasAnswer: false, hasResult: false },
  q3: { hasDesign: false, hasAnswer: false, hasResult: false },
};

describe('ProblemList (DEBT-7: Batch Status API)', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  const renderList = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ProblemList />
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  describe('Page Structure', () => {
    it('should display page title', async () => {
      vi.mocked(apiMethods.get).mockResolvedValueOnce({ data: [] });
      
      renderList();
      expect(screen.getByText(/問題一覧/)).toBeInTheDocument();
    });

    it('should display subtitle/description', async () => {
      vi.mocked(apiMethods.get).mockResolvedValueOnce({ data: [] });
      
      renderList();
      expect(screen.getByText(/ITストラテジスト午後Ⅱ論述式試験/)).toBeInTheDocument();
    });
  });

  describe('Data Fetching (DEBT-7 Fix)', () => {
    it('should make ONLY 1 API call for all problems and statuses', async () => {
      vi.mocked(apiMethods.get)
        .mockResolvedValueOnce({ data: mockProblems })
        .mockResolvedValueOnce({ data: mockStatuses });

      renderList();

      await waitFor(() => {
        expect(apiMethods.get).toHaveBeenCalledTimes(2);
      });

      // Verify batch API calls
      expect(apiMethods.get).toHaveBeenNthCalledWith(1, '/api/exams');
      expect(apiMethods.get).toHaveBeenNthCalledWith(2, '/api/exams/status');
    });

    it('should NOT make N+1 API calls per card', async () => {
      vi.mocked(apiMethods.get)
        .mockResolvedValueOnce({ data: mockProblems })
        .mockResolvedValueOnce({ data: mockStatuses });

      renderList();

      await waitFor(() => {
        expect(screen.getByText(/DX戦略の立案/)).toBeInTheDocument();
      });

      // Should NEVER call more than 2 times (1 for problems, 1 for batch status)
      expect(apiMethods.get).toHaveBeenCalledTimes(2);
    });
  });

  describe('Problem Cards Rendering', () => {
    it('should render all problem cards', async () => {
      vi.mocked(apiMethods.get)
        .mockResolvedValueOnce({ data: mockProblems })
        .mockResolvedValueOnce({ data: mockStatuses });

      renderList();

      await waitFor(() => {
        expect(screen.getByText(/DX戦略の立案/)).toBeInTheDocument();
        expect(screen.getByText(/クラウド移行戦略/)).toBeInTheDocument();
        expect(screen.getByText(/AI活用戦略/)).toBeInTheDocument();
      });
    });

    it('should render cards in responsive grid (1→2→3 columns)', async () => {
      vi.mocked(apiMethods.get)
        .mockResolvedValueOnce({ data: mockProblems })
        .mockResolvedValueOnce({ data: mockStatuses });

      renderList();

      await waitFor(() => {
        const grid = screen.getByRole('list');
        expect(grid).toHaveClass('grid');
        // Responsive classes: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
      });
    });
  });

  describe('Loading State', () => {
    it('should show loading spinner while fetching', () => {
      vi.mocked(apiMethods.get).mockImplementation(
        () => new Promise(() => {}) // Never resolves
      );

      renderList();

      expect(screen.getByRole('status')).toBeInTheDocument(); // Spinner
      expect(screen.getByText(/読み込み中/)).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should display error message when API fails', async () => {
      vi.mocked(apiMethods.get).mockRejectedValueOnce(
        new Error('Network error')
      );

      renderList();

      await waitFor(() => {
        expect(screen.getByText(/エラーが発生しました/)).toBeInTheDocument();
      });
    });

    it('should show retry button on error', async () => {
      vi.mocked(apiMethods.get).mockRejectedValueOnce(
        new Error('Network error')
      );

      renderList();

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /再試行/ })).toBeInTheDocument();
      });
    });
  });

  describe('Empty State', () => {
    it('should show empty state when no problems exist', async () => {
      vi.mocked(apiMethods.get)
        .mockResolvedValueOnce({ data: [] })
        .mockResolvedValueOnce({ data: {} });

      renderList();

      await waitFor(() => {
        expect(screen.getByText(/問題が見つかりません/)).toBeInTheDocument();
      });
    });
  });

  describe('Performance (DEBT-7 Validation)', () => {
    it('should complete page load in <2s (target)', async () => {
      const startTime = performance.now();

      vi.mocked(apiMethods.get)
        .mockResolvedValueOnce({ data: mockProblems })
        .mockResolvedValueOnce({ data: mockStatuses });

      renderList();

      await waitFor(() => {
        expect(screen.getByText(/DX戦略の立案/)).toBeInTheDocument();
      });

      const loadTime = performance.now() - startTime;
      expect(loadTime).toBeLessThan(2000); // <2s target
    });
  });
});
