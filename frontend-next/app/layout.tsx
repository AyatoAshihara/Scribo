import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import styles from "./layout.module.css";
import Sidebar from "./components/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Scribo Next.js Preview",
  description: "SSR preview for Scribo migration",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <div className={styles.shell}>
          <Sidebar />

          <div className={styles.mainPane}>
            <header className={styles.header}>
              <div className={styles.headerTitle}>The Strategist&#39;s Forge</div>
              <div className={styles.headerActions}>
                <span className={styles.headerStatus}>API: Online</span>
                <div className={styles.profileBadge}>
                  <div className={styles.profileDot} aria-hidden="true" />
                  <span className={styles.profileName}>demo-user</span>
                </div>
              </div>
            </header>
            <main className={styles.mainContent}>{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
