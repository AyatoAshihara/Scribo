// Mock API for development
export const mockProblems = [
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
    problemId: 'q1',
    year: '2024',
    season: 'fall',
    title: 'R4秋 問1: AI活用戦略',
    description: '生成AIを活用した業務改革を論述せよ',
  },
];

export const mockStatuses: Record<string, { hasDesign: boolean; hasAnswer: boolean; hasResult: boolean }> = {
  q1: { hasDesign: true, hasAnswer: true, hasResult: true },
  q2: { hasDesign: true, hasAnswer: false, hasResult: false },
  q3: { hasDesign: false, hasAnswer: false, hasResult: false },
};
