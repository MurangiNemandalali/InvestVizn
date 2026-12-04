import { Link, NavLink } from "react-router-dom";
import { navItems } from "../navigation";
import styles from "./SideBar.module.css";

const ctaPath = "/assistant";

function SideBar() {
  return (
    <aside className={styles.sidebar} aria-label="Primary navigation">
      <Link to="/" className={styles.brand}>
        InvestVizn<span className={styles.dot}>.</span>
      </Link>
      <nav className={styles.nav} aria-label="Main">
        {navItems
          .filter((item) => item.to !== ctaPath)
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              aria-label={item.label}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
            >
              <span className={styles.icon} aria-hidden="true">{item.icon}</span>
              <span>{item.short}</span>
            </NavLink>
          ))}
      </nav>
      <NavLink
        to={ctaPath}
        className={({ isActive }) => `${styles.cta} ${isActive ? styles.ctaActive : ""}`}
      >
        <span className={styles.icon} aria-hidden="true">🤖</span>
        Ask AI
      </NavLink>
    </aside>
  );
}

export default SideBar;
