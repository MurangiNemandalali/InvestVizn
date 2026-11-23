import { Link, NavLink } from "react-router-dom";
import { navItems } from "../navigation";
import styles from "./TopBar.module.css";

const ctaPath = "/assistant";

function TopBar() {
  return (
    <header className={styles.bar}>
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
              title={item.label}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
            >
              {item.short}
            </NavLink>
          ))}
      </nav>
      <NavLink to={ctaPath} className={({ isActive }) => `${styles.cta} ${isActive ? styles.ctaActive : ""}`}>
        Ask AI
      </NavLink>
    </header>
  );
}

export default TopBar;
