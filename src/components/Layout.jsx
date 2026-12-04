import { Outlet } from "react-router-dom";
import ReminderCenter from "./ReminderCenter";
import SideBar from "./SideBar";
import styles from "./Layout.module.css";

function Layout() {
  return (
    <div className={styles.shell}>
      <SideBar />
      <div className={styles.content}>
        <main className={styles.main}>
          <Outlet />
        </main>
        <footer className={styles.footer}>
          <span>
            InvestVizn<span className={styles.dot}>.</span> Portfolio Manager Workspace
          </span>
          <span>Sample data for illustration only</span>
        </footer>
      </div>
      <ReminderCenter />
    </div>
  );
}

export default Layout;