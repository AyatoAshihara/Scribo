"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ExamList from "../components/ExamList";
import PageShell from "../components/PageShell";
import shellStyles from "../components/PageShell.module.css";
import styles from "./designs.module.css";

type Design = {
  exam_id: string;
  theme: string;
  updated_at?: string;
  structure?: Array<Record<string, unknown>>;
  module_map?: Record<string, string[]>;
};

type DesignResponse = {
  data?: Design[];
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function DesignsPage() {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const hasDesigns = designs.length > 0;

  const listSummary = useMemo(() => {
    const total = designs.length;
    return total > 0 ? `全${total}件` : "";
  }, [designs.length]);

  const sortedDesigns = useMemo(() => {
    return [...designs].sort((left, right) => {
      const leftTime = left.updated_at ? new Date(left.updated_at).getTime() : 0;
      const rightTime = right.updated_at
        ? new Date(right.updated_at).getTime()
        : 0;
      return rightTime - leftTime;
    });
  }, [designs]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${apiBaseUrl}/api/designs/`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const json = (await response.json()) as DesignResponse;
        const list = json.data ?? [];
        setDesigns(list);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(err instanceof Error ? err.message : "Unknown error");
        setDesigns([]);
      } finally {
        setLoading(false);
      }
    }

    load();

    return () => controller.abort();
  }, [refreshKey]);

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

  const summarizeDesign = (design: Design) => {
    const chapters = design.structure?.length ?? 0;
    const moduleCount = design.module_map
      ? Object.values(design.module_map).reduce(
          (total, list) => total + list.length,
          0
        )
      : 0;

    return {
      chapters,
      moduleCount,
    };
  };

  return (
    <PageShell
      title="論文設計一覧"
      description="設計書の作成と編集を行います。"
    >
      <div className={styles.pageActions}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => setRefreshKey((prev) => prev + 1)}
        >
          更新
        </button>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setIsOpen(true)}
        >
          新規作成
        </button>
      </div>

      <div className={styles.listHeader}>
        <div>
          <div className={styles.listTitle}>設計書一覧</div>
          <div className={styles.listHint}>最近更新された設計から確認できます。</div>
        </div>
        {listSummary && <div className={styles.listCount}>{listSummary}</div>}
      </div>

      {loading && (
        <div className={styles.loading} aria-live="polite">
          設計書を読み込み中...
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

      {!loading && !error && !hasDesigns && (
        <div className={styles.emptyCard}>
          <div className={styles.emptyTitle}>設計書がまだ作成されていません。</div>
          <div className={styles.emptyHint}>
            試験区分を選んで、新しい設計を作成できます。
          </div>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => setIsOpen(true)}
          >
            設計書を作成する
          </button>
        </div>
      )}

      {!loading && !error && hasDesigns && (
        <div className={styles.listGrid}>
          {sortedDesigns.map((design) => {
            const summary = summarizeDesign(design);
            return (
              <article key={design.exam_id} className={styles.listCard}>
                <div className={styles.listCardHeader}>
                  <div>
                    <div className={styles.listCardTitle}>
                      {design.theme || "未設定の設計"}
                    </div>
                    <div className={styles.listCardMeta}>{design.exam_id}</div>
                  </div>
                  <span className={styles.listBadge}>設計</span>
                </div>
                <div className={styles.listCardBody}>
                  <div className={styles.listStat}>
                    章立て: {summary.chapters} / モジュール: {summary.moduleCount}
                  </div>
                  <div className={styles.listStat}>
                    更新: {formatUpdatedAt(design.updated_at)}
                  </div>
                  <div className={styles.cardActions}>
                    <a
                      className={styles.secondaryLink}
                      href={`/designs/${encodeURIComponent(design.exam_id)}`}
                    >
                      設計書を確認する
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className={shellStyles.linkRow}>
        <a className={shellStyles.link} href="/">
          ダッシュボードへ戻る
        </a>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="design-modal-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsOpen(false);
        }}
        onClick={(event) => {
          if (event.currentTarget === event.target) {
            setIsOpen(false);
          }
        }}
        onClose={() => setIsOpen(false)}
      >
        <div className={styles.dialogHeader}>
          <div>
            <div className={styles.dialogTitle} id="design-modal-title">
              設計する問題を選択
            </div>
            <div className={styles.dialogHint}>
              試験区分を切り替えて選択してください。
            </div>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="モーダルを閉じる"
            onClick={() => setIsOpen(false)}
          >
            閉じる
          </button>
        </div>
        <div className={styles.dialogBody}>
          <ExamList variant="selectDesign" withStatus={false} />
        </div>
      </dialog>
    </PageShell>
  );
}
