import ExamList from "./components/ExamList";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.eyebrow}>Scribo Next.js Preview</div>
        <h1 className={styles.title}>The Strategist&#39;s Forge</h1>
        <p className={styles.subtitle}>
          ITストラテジスト論述試験の学習を、戦略的に。API連携のUI検証を行います。
        </p>
      </header>

      <section className={styles.section} aria-labelledby="exam-list-heading">
        <div className={styles.sectionHeader}>
          <h2 id="exam-list-heading" className={styles.sectionTitle}>
            試験一覧
          </h2>
          <p className={styles.sectionHint}>タブで試験区分を切り替えできます。</p>
        </div>
        <ExamList withStatus />
      </section>
    </div>
  );
}
