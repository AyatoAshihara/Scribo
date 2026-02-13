"use client";

import { useState } from "react";
import PageShell from "../components/PageShell";
import shellStyles from "../components/PageShell.module.css";
import styles from "./history.module.css";

type AnswerDetail = {
  submission_id: string;
  exam_type: string;
  problem_id: string;
  answers: Record<string, string>;
  status: string;
  submitted_at: string;
};

type ScoringDetail = {
  submission_id: string;
  aggregate_score: number;
  final_rank: string;
  passed: boolean;
  question_breakdown: Record<string, unknown>;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function HistoryPage() {
  const [submissionId, setSubmissionId] = useState("");
  const [answer, setAnswer] = useState<AnswerDetail | null>(null);
  const [scoring, setScoring] = useState<ScoringDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scoringState, setScoringState] = useState<
    "idle" | "not_scored" | "ready"
  >("idle");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!submissionId.trim()) {
      setError("提出IDを入力してください。");
      setAnswer(null);
      setScoring(null);
      setScoringState("idle");
      return;
    }

    setLoading(true);
    setError(null);
    setAnswer(null);
    setScoring(null);
    setScoringState("idle");

    try {
      const answerResponse = await fetch(
        `${apiBaseUrl}/api/answers/${encodeURIComponent(submissionId)}`
      );

      if (!answerResponse.ok) {
        throw new Error(`回答が見つかりません (${answerResponse.status})`);
      }

      const answerJson = (await answerResponse.json()) as AnswerDetail;
      setAnswer(answerJson);

      const scoringResponse = await fetch(
        `${apiBaseUrl}/api/scoring/${encodeURIComponent(submissionId)}`
      );

      if (scoringResponse.status === 404) {
        setScoringState("not_scored");
        setScoring(null);
      } else if (!scoringResponse.ok) {
        throw new Error(`採点結果の取得に失敗しました (${scoringResponse.status})`);
      } else {
        const scoringJson = (await scoringResponse.json()) as ScoringDetail;
        setScoring(scoringJson);
        setScoringState("ready");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      title="学習履歴"
      description="提出IDを入力して採点結果を確認できます。"
    >
      <form className={styles.searchForm} onSubmit={handleSubmit}>
        <label className={styles.label} htmlFor="submissionId">
          提出ID
        </label>
        <div className={styles.inputRow}>
          <input
            id="submissionId"
            className={styles.input}
            type="text"
            value={submissionId}
            onChange={(event) => setSubmissionId(event.target.value)}
            placeholder="UUID を入力"
          />
          <button type="submit" className={styles.primaryButton}>
            履歴を確認する
          </button>
        </div>
      </form>

      {loading && (
        <div className={styles.loading} aria-live="polite">
          履歴を読み込み中...
        </div>
      )}

      {!loading && error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {!loading && !error && answer && (
        <section className={styles.resultCard}>
          <div className={styles.resultHeader}>
            <div>
              <div className={styles.resultTitle}>回答情報</div>
              <div className={styles.resultMeta}>ID: {answer.submission_id}</div>
              <div className={styles.resultMeta}>試験区分: {answer.exam_type}</div>
              <div className={styles.resultMeta}>問題ID: {answer.problem_id}</div>
            </div>
            <span className={styles.statusBadge}>{answer.status}</span>
          </div>
          <div className={styles.answerList}>
            {Object.entries(answer.answers).map(([key, value]) => (
              <div key={key} className={styles.answerItem}>
                <div className={styles.answerKey}>{key}</div>
                <div className={styles.answerValue}>{value}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading && !error && answer && scoringState === "not_scored" && (
        <div className={styles.emptyCard}>
          採点結果はまだ作成されていません。
        </div>
      )}

      {!loading && !error && scoring && scoringState === "ready" && (
        <section className={styles.resultCard}>
          <div className={styles.resultHeader}>
            <div>
              <div className={styles.resultTitle}>採点結果</div>
              <div className={styles.resultMeta}>
                合計: {scoring.aggregate_score} / ランク: {scoring.final_rank}
              </div>
            </div>
            <span className={styles.statusBadge}>
              {scoring.passed ? "合格" : "要改善"}
            </span>
          </div>
          <pre className={styles.codeBlock}>
            {JSON.stringify(scoring.question_breakdown, null, 2)}
          </pre>
        </section>
      )}

      <div className={shellStyles.linkRow}>
        <a className={shellStyles.link} href="/">
          ダッシュボードへ戻る
        </a>
      </div>
    </PageShell>
  );
}
