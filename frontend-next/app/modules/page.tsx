"use client";

import { useEffect, useMemo, useState } from "react";
import PageShell from "../components/PageShell";
import shellStyles from "../components/PageShell.module.css";
import styles from "./modules.module.css";

type Module = {
  module_id: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function ModulesPage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const hasModules = modules.length > 0;
  const listSummary = useMemo(() => {
    const total = modules.length;
    return total > 0 ? `全${total}件` : "";
  }, [modules.length]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${apiBaseUrl}/api/modules`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const json = (await response.json()) as Module[];
        setModules(json ?? []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(err instanceof Error ? err.message : "Unknown error");
        setModules([]);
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

  const handleSeed = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/modules/seed`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      title="モジュール"
      description="準備モジュールの一覧と編集を提供します。"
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
          onClick={handleSeed}
        >
          テンプレートを追加
        </button>
      </div>

      <div className={styles.listHeader}>
        <div>
          <div className={styles.listTitle}>準備モジュール</div>
          <div className={styles.listHint}>論文設計に使う要素を整理できます。</div>
        </div>
        {listSummary && <div className={styles.listCount}>{listSummary}</div>}
      </div>

      {loading && (
        <div className={styles.loading} aria-live="polite">
          モジュールを読み込み中...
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

      {!loading && !error && !hasModules && (
        <div className={styles.emptyCard}>
          <div className={styles.emptyTitle}>モジュールがまだありません。</div>
          <div className={styles.emptyHint}>
            テンプレートを追加して内容を編集できます。
          </div>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleSeed}
          >
            テンプレートを追加する
          </button>
        </div>
      )}

      {!loading && !error && hasModules && (
        <div className={styles.listGrid}>
          {modules.map((module) => (
            <article key={module.module_id} className={styles.listCard}>
              <div className={styles.listCardHeader}>
                <div>
                  <div className={styles.listCardTitle}>{module.title}</div>
                  <div className={styles.listCardMeta}>
                    更新: {formatUpdatedAt(module.updated_at)}
                  </div>
                </div>
                <span className={styles.listBadge}>{module.category}</span>
              </div>
              <div className={styles.listCardBody}>
                <p className={styles.cardContent}>{module.content}</p>
                {module.tags.length > 0 && (
                  <div className={styles.tagRow}>
                    {module.tags.map((tag) => (
                      <span key={tag} className={styles.tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <div className={shellStyles.linkRow}>
        <a className={shellStyles.link} href="/">
          ダッシュボードへ戻る
        </a>
      </div>
    </PageShell>
  );
}
