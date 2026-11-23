import { matchPath, useLocation } from "react-router-dom";
import { navItems } from "../navigation";
import styles from "./ui.module.css";

function useSection() {
  const { pathname } = useLocation();
  const item = navItems.find((n) => matchPath({ path: n.to, end: n.end ?? false }, pathname));
  return item?.section;
}

function EditorialTitle({ title }) {
  const split = title.lastIndexOf(" ");
  if (split === -1) return <em>{title}</em>;
  return (
    <>
      {title.slice(0, split)} <em>{title.slice(split + 1)}</em>
    </>
  );
}

export function PageHeader({ title, subtitle, isSample }) {
  const section = useSection();
  return (
    <header className={styles.pageHeader}>
      <div>
        {section && <p className={styles.eyebrow}>{section}</p>}
        <h1>
          <EditorialTitle title={title} />
        </h1>
      </div>
      <div className={styles.headerAside}>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {isSample && (
          <span className={styles.sampleBadge} title="Illustrative data ? connect a real data source in src/services/dataService.js">
            Sample data
          </span>
        )}
      </div>
    </header>
  );
}

export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`${styles.panel} ${className}`}>
      {(title || action) && (
        <div className={styles.panelHeader}>
          {title && <h2>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, detail, tone }) {
  return (
    <div className={styles.statCard}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>{value}</span>
      {detail && <span className={`${styles.statDetail} ${tone ? styles[tone] : ""}`}>{detail}</span>}
    </div>
  );
}

export function StatusMessage({ loading, error }) {
  if (loading) return <p className={styles.status}>Loading…</p>;
  if (error) return <p className={`${styles.status} ${styles.negative}`}>Failed to load data: {error.message}</p>;
  return null;
}
