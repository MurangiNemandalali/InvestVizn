import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import AssistantPage from "./pages/AssistantPage";
import BuilderPage from "./pages/BuilderPage";
import ClientsPage from "./pages/ClientsPage";
import LandingPage from "./pages/LandingPage";
import MandatesPage from "./pages/MandatesPage";
import ManagersPage from "./pages/ManagersPage";
import MeetingNotesPage from "./pages/MeetingNotesPage";
import NewsPage from "./pages/NewsPage";
import PortfoliosPage from "./pages/PortfoliosPage";
import QuickLinksPage from "./pages/QuickLinksPage";
import SchedulePage from "./pages/SchedulePage";
import TaaPage from "./pages/TaaPage";
import TeamManagementPage from "./pages/TeamManagementPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<LandingPage />} />
          <Route path="news" element={<NewsPage />} />
          <Route path="portfolios" element={<PortfoliosPage />} />
          <Route path="team" element={<TeamManagementPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="managers" element={<ManagersPage />} />
          <Route path="mandates" element={<MandatesPage />} />
          <Route path="taa" element={<TaaPage />} />
          <Route path="meetings" element={<MeetingNotesPage />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="builder" element={<BuilderPage />} />
          <Route path="links" element={<QuickLinksPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
