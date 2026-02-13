import styles from "./PageShell.module.css";

type PageShellProps = {
  title: string;
  description?: string;
  children?: React.ReactNode;
};

export default function PageShell({ title, description, children }: PageShellProps) {
  return (
    <section className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.eyebrow}>Scribo Next.js Preview</div>
        <h1 className={styles.title}>{title}</h1>
        {description ? <p className={styles.subtitle}>{description}</p> : null}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
