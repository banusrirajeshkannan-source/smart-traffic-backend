import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { TrafficProvider, useTraffic } from './context/TrafficContext';
import { DashboardPage } from './pages/DashboardPage';
import { EmergencyMonitoringPage } from './pages/EmergencyMonitoringPage';
import { HistoricalReportsPage } from './pages/HistoricalReportsPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { SettingsPage } from './pages/SettingsPage';
import { SignalManagementPage } from './pages/SignalManagementPage';
import { TrafficAnalyticsPage } from './pages/TrafficAnalyticsPage';
import { VehicleDetectionPage } from './pages/VehicleDetectionPage';

const AppShell: React.FC = () => {
  const { activePage, settings } = useTraffic();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'live-monitoring':
        return <LiveMonitoringPage />;
      case 'vehicle-detection':
        return <VehicleDetectionPage />;
      case 'analytics':
        return <TrafficAnalyticsPage />;
      case 'signal-management':
        return <SignalManagementPage />;
      case 'emergency':
        return <EmergencyMonitoringPage />;
      case 'reports':
        return <HistoricalReportsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div
      className={`min-h-screen grid-bg ${
        settings.themeContrast === 'high-contrast' ? 'bg-[#03060D]' : 'bg-[#060B16]'
      }`}
    >
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mx-auto max-w-[1520px]"
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <TrafficProvider>
      <AppShell />
    </TrafficProvider>
  );
}

export default App;
