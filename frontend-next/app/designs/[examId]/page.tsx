import PageShell from "../../components/PageShell";
import shellStyles from "../../components/PageShell.module.css";
import styles from "./design-detail.module.css";

type DesignDetail = {
  user_id: string;
  exam_id: string;
  theme: string;
  breakdown: Record<string, unknown>;
  structure: Array<Record<string, unknown>>;
  module_map: Record<string, string[]>;
  created_at: string;
  updated_at: string;
};

type PageProps = {
  params: { examId: string };
};

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

async function fetchDesign(examId: string): Promise<DesignDetail | null> {
  try {
    const response = await fetch(
      `${apiBaseUrl}/api/designs/${encodeURIComponent(examId)}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as DesignDetail;
    return json;
  } catch {
    return null;
  }
}

function formatUpdatedAt(value?: string) {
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
}

function summarizeDesign(design: DesignDetail) {
  const chapters = design.structure?.length ?? 0;
  const moduleCount = design.module_map
    ? Object.values(design.module_map).reduce(
        (total, list) => total + list.length,
        0
      )
    : 0;

  return { chapters, moduleCount };
}

export default async function DesignDetailPage({ params }: PageProps) {
  const design = await fetchDesign(params.examId);

  if (!design) {
    return (
      <PageShell title="設計書の詳細" description="設計データの取得に失敗しました。">
        <div className={shellStyles.card}>
          設計書の読み込みに失敗しました。時間をおいて再試行してください。
        </div>
        <div className={shellStyles.linkRow}>
          <a className={shellStyles.link} href="/designs">
            設計一覧へ戻る
          </a>
          <a className={shellStyles.link} href="/">
            ダッシュボードへ戻る
          </a>
        </div>
      </PageShell>
    );
  }

  const summary = summarizeDesign(design);

  return (
    <PageShell
      title="設計書の詳細"
      description="設計書の構成と関連モジュールを確認できます。"
    >
      <div className={styles.headerCard}>
        <div>
          <div className={styles.themeTitle}>{design.theme || "未設定の設計"}</div>
          <div className={styles.meta}>ID: {design.exam_id}</div>
          <div className={styles.meta}>更新: {formatUpdatedAt(design.updated_at)}</div>
        </div>
        <div className={styles.summaryBox}>
          <div>章立て: {summary.chapters}</div>
          <div>モジュール: {summary.moduleCount}</div>
        </div>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>設問分解</h2>
        {Object.keys(design.breakdown || {}).length > 0 ? (
          <pre className={styles.codeBlock}>
            {JSON.stringify(design.breakdown, null, 2)}
          </pre>
        ) : (
          <div className={styles.emptyState}>設問分解がまだ作成されていません。</div>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>章構成</h2>
        {design.structure && design.structure.length > 0 ? (
          <pre className={styles.codeBlock}>
            {JSON.stringify(design.structure, null, 2)}
          </pre>
        ) : (
          <div className={styles.emptyState}>章構成がまだ作成されていません。</div>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>モジュール割当</h2>
        {Object.keys(design.module_map || {}).length > 0 ? (
          <pre className={styles.codeBlock}>
            {JSON.stringify(design.module_map, null, 2)}
          </pre>
        ) : (
          <div className={styles.emptyState}>モジュール割当がまだ作成されていません。</div>
        )}
      </section>

      <div className={shellStyles.linkRow}>
        <a className={shellStyles.link} href="/designs">
          設計一覧へ戻る
        </a>
        <a className={shellStyles.link} href="/">
          ダッシュボードへ戻る
        </a>
      </div>
    </PageShell>
  );
}
