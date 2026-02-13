"use client";

import { usePathname } from "next/navigation";
import { cn } from "../lib/cn";
import styles from "../layout.module.css";

type NavItem = {
  label: string;
  href: string;
  match: (pathname: string) => boolean;
};

const navItems: NavItem[] = [
  {
    label: "ダッシュボード",
    href: "/",
    match: (pathname) => pathname === "/" || pathname.startsWith("/exam"),
  },
  {
    label: "一覧",
    href: "/modules",
    match: (pathname) => pathname.startsWith("/modules"),
  },
  {
    label: "一覧",
    href: "/designs",
    match: (pathname) =>
      pathname.startsWith("/designs") || pathname.startsWith("/design"),
  },
  {
    label: "学習履歴",
    href: "/history",
    match: (pathname) => pathname.startsWith("/history"),
  },
];

export default function Sidebar() {
  const pathname = usePathname() ?? "/";

  return (
    <aside className={styles.sidebar} aria-label="サイドバー">
      <div className={styles.brand}>Scribo</div>
      <nav className={styles.nav}>
        <a
          className={cn(
            styles.navItem,
            navItems[0].match(pathname) && styles.navItemActive
          )}
          href={navItems[0].href}
          aria-current={navItems[0].match(pathname) ? "page" : undefined}
        >
          {navItems[0].label}
        </a>
        <div className={styles.navGroup}>
          <div className={styles.navGroupTitle}>モジュール</div>
          <a
            className={cn(
              styles.navItem,
              navItems[1].match(pathname) && styles.navItemActive
            )}
            href={navItems[1].href}
            aria-current={navItems[1].match(pathname) ? "page" : undefined}
          >
            {navItems[1].label}
          </a>
        </div>
        <div className={styles.navGroup}>
          <div className={styles.navGroupTitle}>設計書</div>
          <a
            className={cn(
              styles.navItem,
              navItems[2].match(pathname) && styles.navItemActive
            )}
            href={navItems[2].href}
            aria-current={navItems[2].match(pathname) ? "page" : undefined}
          >
            {navItems[2].label}
          </a>
        </div>
        <div className={styles.navGroup}>
          <div className={styles.navGroupTitle}>統計</div>
          <a
            className={cn(
              styles.navItem,
              navItems[3].match(pathname) && styles.navItemActive
            )}
            href={navItems[3].href}
            aria-current={navItems[3].match(pathname) ? "page" : undefined}
          >
            {navItems[3].label}
          </a>
        </div>
      </nav>
    </aside>
  );
}
