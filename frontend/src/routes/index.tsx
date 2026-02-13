import { useQuery } from '@tanstack/react-query';
import { apiMethods } from '../lib/api';
import { mockProblems, mockStatuses } from '../lib/mockData';
import { ProblemCard, Problem, ProblemStatus } from '../components/ProblemCard';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';

interface ProblemsResponse {
  data: Problem[];
}

interface StatusesResponse {
  data: Record<string, ProblemStatus>;
}

const USE_MOCK_DATA = true; // 開発モード切替

/**
 * Problem List Page
 * Displays all available problems for users to solve
 * DEBT-7 Fix: Uses batch status API (1 request instead of N+1)
 */
export default function ProblemListPage() {
  // Fetch all problems (1 API call)
  const {
    data: problemsData,
    isLoading: problemsLoading,
    error: problemsError,
    refetch: refetchProblems,
  } = useQuery<ProblemsResponse>({
    queryKey: ['problems'],
    queryFn: () => {
      if (USE_MOCK_DATA) {
        return Promise.resolve({ data: mockProblems });
      }
      return apiMethods.get('/api/exams');
    },
  });

  // Fetch all statuses in batch (1 API call - DEBT-7 fix)
  const {
    data: statusesData,
    isLoading: statusesLoading,
    error: statusesError,
  } = useQuery<StatusesResponse>({
    queryKey: ['problemStatuses'],
    queryFn: () => {
      if (USE_MOCK_DATA) {
        return Promise.resolve({ data: mockStatuses });
      }
      return apiMethods.get('/api/exams/status');
    },
    enabled: !!problemsData?.data,
  });

  const problems = problemsData?.data || [];
  const statuses = statusesData?.data || {};

  const isLoading = problemsLoading || statusesLoading;
  const error = problemsError || statusesError;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Spinner size="lg" />
        <p className="mt-4 text-text-secondary">読み込み中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <p className="text-error mb-4">
          エラーが発生しました。もう一度お試しください。
        </p>
        <Button onClick={() => refetchProblems()}>再試行</Button>
      </div>
    );
  }

  if (problems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <p className="text-text-secondary">問題が見つかりませんでした。</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-text-emphasis mb-2">
          問題一覧
        </h1>
        <p className="text-text-secondary">
          ITストラテジスト午後Ⅱ論述式試験の過去問題です
        </p>
      </header>

      {/* Problem Grid */}
      <ul
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        role="list"
      >
        {problems.map((problem) => (
          <li key={problem.problemId}>
            <ProblemCard
              problem={problem}
              status={statuses[problem.problemId] || {
                hasDesign: false,
                hasAnswer: false,
                hasResult: false,
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
