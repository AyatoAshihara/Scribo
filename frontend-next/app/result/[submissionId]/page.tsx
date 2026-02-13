"use client";

import { useEffect, useState } from "react";
import PageShell from "../../components/PageShell";
import shellStyles from "../../components/PageShell.module.css";
import styles from "./result.module.css";

type CriteriaScore = {
  criterion: string;
  weight: number;
  points: number;
  comment?: string;
};

type QuestionBreakdown = {
  level: string;
  question_score: number;
  word_count: number;
  criteria_scores: CriteriaScore[];
};

type ScoringDetail = {
  submission_id: string;
  aggregate_score: number;
  final_rank: string;
  passed: boolean;
  question_breakdown: Record<string, QuestionBreakdown>;
};

type ResultPageProps = {
  params: { submissionId: string };
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function ResultPage({ params }: ResultPageProps) {
  const submissionId = decodeURIComponent(params.submissionId);
  const [result, setResult] = useState<ScoringDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "not_scored" | "ready">(
    "idle"
  );

  const fetchResult = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/scoring/${encodeURIComponent(submissionId)}`
      );

      if (response.status === 404) {
        setStatus("not_scored");
        setResult(null);
        return;
      }

      if (!response.ok) {
        throw new Error(`採点結果の取得に失敗しました (${response.status})`);
      }

      const json = (await response.json()) as ScoringDetail;
      setResult(json);
      setStatus("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setStatus("idle");
    } finally {
      setLoading(false);
    }
  };

  const handleScore = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/scoring`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submission_id: submissionId }),
      });

      if (!response.ok) {
        throw new Error(`採点に失敗しました (${response.status})`);
      }

      await fetchResult();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResult();
  }, [submissionId]);

  return (
    <PageShell title="採点結果" description="採点結果の詳細を確認できます。">
      <div className={styles.metaRow}>提出ID: {submissionId}</div>

      {loading && (
        <div className={styles.loading} aria-live="polite">
          採点結果を読み込み中...
        </div>
      )}

      {!loading && error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {!loading && !error && status === "not_scored" && (
        <div className={styles.emptyCard}>
          <div className={styles.emptyTitle}>採点結果がまだありません。</div>
          <div className={styles.emptyHint}>
            採点を開始すると結果が表示されます。
          </div>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleScore}
          >
            採点を開始する
          </button>
        </div>
      )}

      {!loading && !error && result && status === "ready" && (
        <div className={styles.resultStack}>
          <section className={styles.summaryCard}>
            <div>
              <div className={styles.summaryTitle}>総合評価</div>
              <div className={styles.summaryMeta}>
                スコア: {result.aggregate_score} / ランク: {result.final_rank}
              </div>
            </div>
            <span className={styles.statusBadge}>
              {result.passed ? "合格" : "要改善"}
            </span>
          </section>

          <section className={styles.card}>
            <div className={styles.cardTitle}>設問別評価</div>
            <div className={styles.questionGrid}>
              {Object.entries(result.question_breakdown || {}).map(
                ([question, breakdown]) => (
                  <div key={question} className={styles.questionCard}>
                    <div className={styles.questionHeader}>
                      <div className={styles.questionKey}>{question}</div>
                      <span className={styles.rankBadge}>{breakdown.level}</span>
                    </div>
                    <div className={styles.questionMeta}>
                      スコア: {breakdown.question_score} / 文字数:
                      {breakdown.word_count}
                    </div>
                  </div>
                )
              )}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardTitle}>観点別コメント</div>
            <div className={styles.criteriaList}>
              {Object.entries(result.question_breakdown || {}).map(
                ([question, breakdown]) => (
                  <div key={question} className={styles.criteriaBlock}>
                    <div className={styles.criteriaTitle}>{question}</div>
                    {breakdown.criteria_scores.map((score) => (
                      <div key={score.criterion} className={styles.criteriaItem}>
                        <div className={styles.criteriaHeader}>
                          <span>{score.criterion}</span>
                          <span className={styles.criteriaPoints}>
                            {score.points}点
                          </span>
                        </div>
                        {score.comment ? (
                          <div className={styles.criteriaComment}>
                            {score.comment}
                          </div>
                        ) : (
                          <div className={styles.criteriaComment}>
                            コメントはまだありません。
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          </section>
        </div>
      )}

      <div className={shellStyles.linkRow}>
        <a className={shellStyles.link} href="/history">
          履歴へ戻る
        </a>
        <a className={shellStyles.link} href="/">
          ダッシュボードへ戻る
        </a>
      </div>
    </PageShell>
  );
}
