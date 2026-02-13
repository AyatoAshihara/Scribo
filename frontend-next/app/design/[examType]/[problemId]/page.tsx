"use client";

import { useEffect, useMemo, useState } from "react";
import PageShell from "../../../components/PageShell";
import shellStyles from "../../../components/PageShell.module.css";
import styles from "./design-wizard.module.css";

type DesignPageProps = {
  params: {
    examType: string;
    problemId: string;
  };
};

type ProblemDetail = {
  title: string;
  year_term: string;
  problem_content: string;
  problem_question: Record<string, string>;
};

type DesignDetail = {
  exam_id: string;
  theme: string;
  breakdown: Record<string, unknown>;
  structure: Array<Record<string, unknown>>;
  module_map: Record<string, string[]>;
  updated_at: string;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function DesignPage({ params }: DesignPageProps) {
  const examType = params.examType.toUpperCase();
  const examId = decodeURIComponent(params.problemId);

  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [design, setDesign] = useState<DesignDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [theme, setTheme] = useState("");
  const [breakdownText, setBreakdownText] = useState("{}");
  const [structureText, setStructureText] = useState("[]");
  const [moduleMapText, setModuleMapText] = useState("{}");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [problemResponse, designResponse] = await Promise.all([
          fetch(
            `${apiBaseUrl}/api/exams/detail?exam_type=${examType}&problem_id=${encodeURIComponent(
              examId
            )}`,
            { signal: controller.signal }
          ),
          fetch(`${apiBaseUrl}/api/designs/${encodeURIComponent(examId)}`, {
            signal: controller.signal,
          }),
        ]);

        if (!problemResponse.ok) {
          throw new Error(`問題取得エラー: ${problemResponse.status}`);
        }

        if (!designResponse.ok) {
          throw new Error(`設計取得エラー: ${designResponse.status}`);
        }

        const problemJson = (await problemResponse.json()) as ProblemDetail;
        const designJson = (await designResponse.json()) as DesignDetail;

        setProblem(problemJson);
        setDesign(designJson);
        setTheme(designJson.theme || "");
        setBreakdownText(JSON.stringify(designJson.breakdown ?? {}, null, 2));
        setStructureText(JSON.stringify(designJson.structure ?? [], null, 2));
        setModuleMapText(JSON.stringify(designJson.module_map ?? {}, null, 2));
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

  const formatUpdatedAt = (value?: string) => {
    if (!value) return "更新日時不明";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "更新日時不明";
    return date.toLocaleString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const parseJson = (value: string, fallback: "object" | "array") => {
    if (!value.trim()) {
      return fallback === "array" ? [] : {};
    }
    return JSON.parse(value);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    try {
      const breakdown = parseJson(breakdownText, "object") as Record<
        string,
        unknown
      >;
      const structure = parseJson(structureText, "array") as Array<
        Record<string, unknown>
      >;
      const moduleMap = parseJson(moduleMapText, "object") as Record<
        string,
        string[]
      >;

      const payload = {
        exam_id: examId,
        theme,
        breakdown,
        structure,
        module_map: moduleMap,
      };

      const response = await fetch(`${apiBaseUrl}/api/designs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`保存に失敗しました (${response.status})`);
      }

      const json = (await response.json()) as DesignDetail;
      setDesign(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSaving(false);
    }
  };

  const problemSummary = useMemo(() => {
    if (!problem) return null;
    return {
      title: problem.title,
      yearTerm: problem.year_term,
      questionCount: Object.keys(problem.problem_question || {}).length,
    };
  }, [problem]);

  return (
    <PageShell
      title="論文設計"
      description="設計書の骨子を編集できます。"
    >
      {loading && (
        <div className={styles.loading} aria-live="polite">
          設計書を読み込み中...
        </div>
      )}

      {!loading && error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className={styles.layout}>
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.cardTitle}>対象問題</div>
                <div className={styles.cardMeta}>ID: {examId}</div>
              </div>
              <a className={styles.secondaryLink} href="/modules">
                モジュールを開く
              </a>
            </div>
            {problemSummary && (
              <div className={styles.cardBody}>
                <div className={styles.summaryTitle}>{problemSummary.title}</div>
                <div className={styles.cardMeta}>{problemSummary.yearTerm}</div>
                <div className={styles.cardMeta}>
                  設問数: {problemSummary.questionCount}
                </div>
              </div>
            )}
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.cardTitle}>設計書</div>
                <div className={styles.cardMeta}>
                  更新: {formatUpdatedAt(design?.updated_at)}
                </div>
              </div>
            </div>
            <div className={styles.cardBody}>
              <label className={styles.label} htmlFor="theme">
                テーマ
              </label>
              <input
                id="theme"
                className={styles.input}
                value={theme}
                onChange={(event) => setTheme(event.target.value)}
                placeholder="設計の方向性を入力"
              />

              <label className={styles.label} htmlFor="breakdown">
                設問分解 (JSON)
              </label>
              <textarea
                id="breakdown"
                className={styles.textarea}
                value={breakdownText}
                onChange={(event) => setBreakdownText(event.target.value)}
              />

              <label className={styles.label} htmlFor="structure">
                章構成 (JSON)
              </label>
              <textarea
                id="structure"
                className={styles.textarea}
                value={structureText}
                onChange={(event) => setStructureText(event.target.value)}
              />

              <label className={styles.label} htmlFor="moduleMap">
                モジュール割当 (JSON)
              </label>
              <textarea
                id="moduleMap"
                className={styles.textarea}
                value={moduleMapText}
                onChange={(event) => setModuleMapText(event.target.value)}
              />
            </div>
            <div className={styles.cardFooter}>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={handleSave}
                disabled={saving}
              >
                設計書を保存する
              </button>
            </div>
          </section>
        </div>
      )}

      <div className={shellStyles.linkRow}>
        <a className={shellStyles.link} href="/designs">
          設計一覧へ戻る
        </a>
        <a
          className={shellStyles.link}
          href={`/exam/${examType}/${encodeURIComponent(examId)}`}
        >
          問題へ戻る
        </a>
      </div>
    </PageShell>
  );
}
