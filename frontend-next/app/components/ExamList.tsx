"use client";

import { useEffect, useId, useMemo, useState } from "react";
import styles from "./exam-list.module.css";

type Exam = {
  examType: string;
  problemId: string;
  year: string;
  season: string;
  title: string;
  description: string;
};

type ExamResponse = {
  data: Exam[];
};

type ExamStatus = {
  hasDesign: boolean;
  hasAnswer: boolean;
  hasResult: boolean;
};

type ExamStatusResponse = {
  data: Record<string, ExamStatus>;
};

type ExamItem = Exam & {
  status?: ExamStatus;
};

type ExamListProps = {
  withStatus?: boolean;
  variant?: "dashboard" | "selectDesign";
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

const examTabs = [
  { id: "IS", label: "ITストラテジスト" },
  { id: "PM", label: "プロジェクトマネージャ" },
  { id: "SA", label: "システムアーキテクト" },
] as const;

type ExamTabId = (typeof examTabs)[number]["id"];

function buildStatusKey(exam: Exam): string {
  return buildExamId(exam);
}

function buildExamId(exam: Exam): string {
  const seasonMap: Record<string, string> = {
    spring: "SPRING",
    fall: "FALL",
  };

  const season = seasonMap[exam.season] ?? exam.season.toUpperCase();
  const problem = exam.problemId.toUpperCase();
  return `YEAR#${exam.year}${season}#ESSAY#${problem}`;
}

export default function ExamList({
  withStatus = true,
  variant = "dashboard",
}: ExamListProps) {
  const [activeTab, setActiveTab] = useState<ExamTabId>("IS");
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const panelId = useId();
  const showStatus = withStatus && variant === "dashboard";
  const isSelectDesign = variant === "selectDesign";

  const hasData = exams.length > 0;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const examResponse = await fetch(
          `${apiBaseUrl}/api/exams?exam_type=${activeTab}`,
          { signal: controller.signal }
        );

        if (!examResponse.ok) {
          throw new Error(`API error: ${examResponse.status}`);
        }

        const examJson = (await examResponse.json()) as ExamResponse;
        const examList = examJson.data ?? [];

        if (!showStatus) {
          setExams(examList);
          return;
        }

        const statusResponse = await fetch(
          `${apiBaseUrl}/api/exams/status?exam_type=${activeTab}`,
          { signal: controller.signal }
        );

        if (!statusResponse.ok) {
          throw new Error(`Status error: ${statusResponse.status}`);
        }

        const statusJson = (await statusResponse.json()) as ExamStatusResponse;
        const statusMap = statusJson.data ?? {};

        const merged = examList.map((exam) => {
          const statusKey = buildStatusKey(exam);
          return {
            ...exam,
            status: statusMap[statusKey],
          };
        });

        setExams(merged);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(err instanceof Error ? err.message : "Unknown error");
        setExams([]);
      } finally {
        setLoading(false);
      }
    }

    load();

    return () => controller.abort();
  }, [activeTab, refreshKey, withStatus]);

  const tabs = useMemo(
    () =>
      examTabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-controls={panelId}
          tabIndex={activeTab === tab.id ? 0 : -1}
          className={`${styles.tab} ${
            activeTab === tab.id ? styles.tabActive : ""
          }`}
          onClick={() => setActiveTab(tab.id)}
        >
          {tab.label}
        </button>
      )),
    [activeTab]
  );

  return (
    <div className={styles.container}>
      <div className={styles.tabs} role="tablist" aria-label="試験区分">
        {tabs}
        <button
          type="button"
          className={styles.refresh}
          onClick={() => setRefreshKey((prev) => prev + 1)}
        >
          更新
        </button>
      </div>

      {loading && (
        <div className={styles.skeletonGrid} aria-live="polite">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className={styles.skeletonCard}>
              <div className={styles.skeletonTitle} />
              <div className={styles.skeletonMeta} />
              <div className={styles.skeletonLine} />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className={styles.error} role="alert">
          <div>読み込みエラー: {error}</div>
          <button
            type="button"
            className={styles.retry}
            onClick={() => setRefreshKey((prev) => prev + 1)}
          >
            再試行
          </button>
        </div>
      )}

      {!loading && !error && !hasData && (
        <div className={styles.empty}>
          <div className={styles.emptyTitle}>該当する試験がありません</div>
          <div className={styles.emptyHint}>別の区分を選択してください。</div>
        </div>
      )}

      {!loading && !error && hasData && (
        <div
          id={panelId}
          role="tabpanel"
          className={isSelectDesign ? styles.list : styles.grid}
        >
          {exams.map((exam) => {
            const examId = buildExamId(exam);
            return (
              <article
                key={`${exam.examType}-${exam.problemId}-${exam.year}-${exam.season}-${exam.title}`}
                className={isSelectDesign ? styles.listItem : styles.card}
              >
              <div className={isSelectDesign ? styles.listMain : styles.cardHeader}>
                <div>
                  <h3 className={isSelectDesign ? styles.listTitle : styles.cardTitle}>
                    {exam.title}
                  </h3>
                  <div className={isSelectDesign ? styles.listMeta : styles.cardMeta}>
                    {exam.year} {exam.season}
                  </div>
                </div>
                {!isSelectDesign && <span className={styles.badge}>論述</span>}
              </div>
              {!isSelectDesign && (
                <p className={styles.cardDescription}>{exam.description}</p>
              )}
              {isSelectDesign ? (
                <div className={styles.listAction}>
                  <a
                    className={styles.listButton}
                    href={`/design/${activeTab}/${encodeURIComponent(
                      examId
                    )}`}
                  >
                    設計する
                  </a>
                </div>
              ) : (
                <div className={styles.cardFooter}>
                  {showStatus && exam.status && (
                    <div className={styles.statusRow}>
                      <span
                        className={`${styles.statusBadge} ${
                          exam.status.hasDesign
                            ? styles.statusOk
                            : styles.statusIdle
                        }`}
                      >
                        設計
                      </span>
                      <span
                        className={`${styles.statusBadge} ${
                          exam.status.hasAnswer
                            ? styles.statusOk
                            : styles.statusIdle
                        }`}
                      >
                        解答
                      </span>
                      <span
                        className={`${styles.statusBadge} ${
                          exam.status.hasResult
                            ? styles.statusOk
                            : styles.statusIdle
                        }`}
                      >
                        採点
                      </span>
                    </div>
                  )}
                  <div className={styles.actionRow}>
                    <a
                      className={`${styles.actionButton} ${styles.actionSecondary}`}
                      href={`/exam/${activeTab}/${encodeURIComponent(
                        examId
                      )}`}
                    >
                      解答
                    </a>
                    <a
                      className={`${styles.actionButton} ${styles.actionPrimary}`}
                      href={`/design/${activeTab}/${encodeURIComponent(
                        examId
                      )}`}
                    >
                      設計
                    </a>
                  </div>
                </div>
              )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
