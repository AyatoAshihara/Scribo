import { Link } from 'react-router-dom';
import { Badge } from './ui/Badge';
import { Card, CardBody } from './ui/Card';

export interface ProblemStatus {
  hasDesign: boolean;
  hasAnswer: boolean;
  hasResult: boolean;
}

export interface Problem {
  examType: string;
  problemId: string;
  year: string;
  season: string;
  title: string;
  description: string;
}

interface ProblemCardProps {
  problem: Problem;
  status: ProblemStatus;
}

const seasonMap: Record<string, string> = {
  spring: '春',
  fall: '秋',
};

export function ProblemCard({ problem, status }: ProblemCardProps) {
  const { examType, problemId, year, season, title, description } = problem;
  const { hasDesign, hasAnswer, hasResult } = status;

  const href = `/exam/${examType}/${problemId}`;
  const seasonText = seasonMap[season] || season;

  return (
    <Link 
      to={href} 
      className="sc-card block transition-all duration-200 hover:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
      aria-label={title}
    >
      <CardBody>
        {/* Header: Year/Season Badge */}
        <div className="flex items-center justify-between mb-3">
          <Badge variant="neutral">
            {year}年 {seasonText}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-text-primary mb-2">
          {title}
        </h3>

        {/* Description */}
        {description && (
          <p className="text-sm text-text-secondary mb-4 line-clamp-2">
            {description}
          </p>
        )}

        {/* Status Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={hasDesign ? 'success' : 'neutral'}>
            {hasDesign ? '✓' : '○'} 設計
          </Badge>
          <Badge variant={hasAnswer ? 'success' : 'neutral'}>
            {hasAnswer ? '✓' : '○'} 回答
          </Badge>
          <Badge variant={hasResult ? 'success' : 'neutral'}>
            {hasResult ? '✓' : '○'} 採点
          </Badge>
        </div>
      </CardBody>
    </Link>
  );
}
