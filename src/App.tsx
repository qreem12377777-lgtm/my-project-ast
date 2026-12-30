/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuthScreens } from './components/auth/AuthScreens';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { EvaluationPage } from './components/dashboard/EvaluationPage';
import { HistoryPage } from './components/dashboard/HistoryPage';
import { LandCoverPage } from './components/dashboard/LandCoverPage';
import { NewAnalysisPage } from './components/dashboard/NewAnalysisPage';
import { OverviewPage } from './components/dashboard/OverviewPage';
import { ReportsPage } from './components/dashboard/ReportsPage';
import { SettingsPage } from './components/dashboard/SettingsPage';
import { TimelinePage } from './components/dashboard/TimelinePage';
import { UsersPage } from './components/dashboard/UsersPage';
import { LandingPage } from './components/landing/LandingPage';
import { AppProvider, useApp } from './context/AppContext';

function AppRouter() {
  const { route, dashboardPage } = useApp();

  if (route === 'landing') {
    return <LandingPage />;
  }

  if (
    route === 'login' ||
    route === 'register' ||
    route === 'forgot-password' ||
    route === 'reset-password'
  ) {
    return <AuthScreens />;
  }

  return (
    <DashboardLayout>
      {dashboardPage === 'overview' && <OverviewPage />}
      {dashboardPage === 'new-analysis' && <NewAnalysisPage />}
      {dashboardPage === 'history' && <HistoryPage />}
      {dashboardPage === 'timeline' && <TimelinePage />}
      {dashboardPage === 'land-cover' && <LandCoverPage />}
      {dashboardPage === 'evaluation' && <EvaluationPage />}
      {dashboardPage === 'reports' && <ReportsPage />}
      {dashboardPage === 'users' && <UsersPage />}
      {dashboardPage === 'settings' && <SettingsPage />}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
