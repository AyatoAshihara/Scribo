"use client";

import { useEffect, useMemo, useState } from "react";
import PageShell from "../../../components/PageShell";
import shellStyles from "../../../components/PageShell.module.css";
import styles from "./exam-detail.module.css";

type ExamPageProps = {
  params: {
    examType: string;
    problemId: string;
  };
};

type ProblemDetail = {
  exam_type: string;
  problem_id: string;
  title: string;
  year_term: string;
  problem_content: string;
  problem_question: Record<string, string>;
  word_count_limits: Record<string, { min: number; max: number }>;
};

type AnswerResponse = {
  submission_id: string;
  submitted_at: string;
  message: string;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function ExamPage({ params }: ExamPageProps) {
  const examType = params.examType.toUpperCase();
  const examId = decodeURIComponent(params.problemId);

  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [scoringState, setScoringState] = useState<
    "idle" | "processing" | "done" | "failed"
  >("idle");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${apiBaseUrl}/api/exams/detail?exam_type=${examType}&problem_id=${encodeURIComponent(
            examId
          )}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const json = (await response.json()) as ProblemDetail;
        setProblem(json);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    load();

    return () => controller.abort();
  }, [examType, examId]);

  useEffect(() => {
    if (!problem) return;

    const initialKeys = Object.keys(problem.problem_question || {});
    if (initialKeys.length === 0) return;

    setAnswers((prev) => {
      if (Object.keys(prev).length > 0) return prev;
      const next: Record<string, string> = {};
      initialKeys.forEach((key) => {
        next[key] = "";
      });
      return next;
    });
  }, [problem]);

  const questionKeys = useMemo(() => {
    const keys = problem ? Object.keys(problem.problem_question || {}) : [];
    return keys.length > 0 ? keys : ["設問ア", "設問イ", "設問ウ"];
  }, [problem]);

  const getWordCount = (value: string) => {
    return value.replace(/\s/g, "").length;
  };

  const handleAnswerChange = (key: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const buildWordCounts = () => {
    const counts: Record<string, number> = {};
    Object.entries(answers).forEach(([key, value]) => {
      counts[key] = getWordCount(value);
    });
    return counts;
  };

  const handleSave = async (status: "draft" | "submitted") => {
    if (!problem) return;

    setSaving(true);
    setError(null);
    setScoringState("idle");

    try {
      const payload = {
        exam_type: examType,
        problem_id: problem.problem_id,
        answers,
        status,
        metadata: {
          word_counts: buildWordCounts(),
        },
      };

      const response = await fetch(`${apiBaseUrl}/api/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const json = (await response.json()) as AnswerResponse;
      setSubmissionId(json.submission_id);

      if (status === "submitted") {
        setScoringState("processing");
        const scoringResponse = await fetch(`${apiBaseUrl}/api/scoring`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ submission_id: json.submission_id }),
        });

        if (!scoringResponse.ok) {
          throw new Error(`採点に失敗しました (${scoringResponse.status})`);
        }

        setScoringState("done");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setScoringState("failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell
      title="問題（解答）"
      description="論述問題の内容を確認して解答を作成します。"
    >
      {loading && (
        <div className={styles.loading} aria-live="polite">
          問題を読み込み中...
        </div>
      )}

      {!loading && error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {!loading && !error && problem && (
        <div className={styles.layout}>
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.cardTitle}>{problem.title}</div>
                <div className={styles.cardMeta}>{problem.year_term}</div>
                <div className={styles.cardMeta}>ID: {problem.problem_id}</div>
              </div>
              <a
                className={styles.secondaryLink}
                href={`/design/${examType}/${encodeURIComponent(examId)}`}
              >
                設計書を確認する
              </a>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.sectionLabel}>問題文</div>
              <div className={styles.problemContent}>{problem.problem_content}</div>
              <div className={styles.sectionLabel}>設問</div>
              <div className={styles.questionList}>
                {Object.entries(problem.problem_question).map(([key, value]) => (
                  <div key={key} className={styles.questionItem}>
                    <div className={styles.questionKey}>{key}</div>
                    <div className={styles.questionText}>{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.cardTitle}>回答入力</div>
                <div className={styles.cardMeta}>
                  文字数目安を確認しながら入力してください。
                </div>
              </div>
              {submissionId && (
                <span className={styles.statusBadge}>保存済み</span>
              )}
            </div>
            <div className={styles.cardBody}>
              {questionKeys.map((key) => {
                const value = answers[key] ?? "";
                const counts = getWordCount(value);
                const limits = problem.word_count_limits?.[key];
                return (
                  <div key={key} className={styles.answerBlock}>
                    <div className={styles.answerHeader}>
                      <div className={styles.questionKey}>{key}</div>
                      <div className={styles.wordMeta}>
                        {limits ? `${limits.min}-${limits.max}字` : "目安なし"} / {counts}字
                      </div>
                    </div>
                    <textarea
                      className={styles.textarea}
                      value={value}
                      onChange={(event) =>
                        handleAnswerChange(key, event.target.value)
                      }
                      placeholder={`${key}の回答を入力してください。`}
                    />
                  </div>
                );
              })}
            </div>
            <div className={styles.cardFooter}>
              <div className={styles.actionRow}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => handleSave("draft")}
                  disabled={saving}
                >
                  下書き保存
                </button>
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => handleSave("submitted")}
                  disabled={saving}
                  aria-busy={saving}
                >
                  回答を送信して採点
                </button>
              </div>
              {scoringState === "processing" && (
                <div className={styles.helperText}>
                  採点中です。完了まで数十秒かかる場合があります。
                </div>
              )}
              {submissionId && scoringState === "done" && (
                <a
                  className={styles.primaryLink}
                  href={`/result/${encodeURIComponent(submissionId)}`}
                >
                  採点結果を見る
                </a>
              )}
              {scoringState === "failed" && (
                <div className={styles.error}>採点に失敗しました。</div>
              )}
            </div>
          </section>
        </div>
      )}

      <div className={shellStyles.linkRow}>
        <a className={shellStyles.link} href="/">
          問題一覧へ戻る
        </a>
      </div>
    </PageShell>
  );
}
