import { Outlet } from "react-router-dom";
import ReminderCenter from "./ReminderCenter";
import TopBar from "./TopBar";
import styles from "./Layout.module.css";

function Layout() {
  return (
    <div className={styles.shell}>
      <TopBar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <span>
          InvestVizn<span className={styles.dot}>.</span> Portfolio Manager Workspace
        </span>
        <span>Sample data for illustration only</span>
      </footer>
      <ReminderCenter />
    </div>
  );
}

export default Layout;