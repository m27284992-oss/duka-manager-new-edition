/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Shell } from './components/Shell';
import { RetailerDashboard } from './components/Dashboards';
import { InventorySection, SalesSection, SettingsSection, ReportsSection, CreditSection, SyncSection } from './components/Sections';
import { AccountsAndPermissions } from './components/AccountsAndPermissions';
import { LockScreen } from './components/LockScreen';
import { AnimatePresence } from 'motion/react';

function NavigationManager() {
  const { activeTab, setActiveTab, securitySettings } = useApp();
  const [isSessionAuthenticated, setIsSessionAuthenticated] = useState(!securitySettings.isLocked);

  // When security settings change (e.g. lock is enabled), update session auth
  useEffect(() => {
    if (!securitySettings.isLocked) {
      setIsSessionAuthenticated(true);
    }
  }, [securitySettings.isLocked]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <RetailerDashboard />;
      case 'inventory':
        return <InventorySection />;
      case 'credit':
        return <CreditSection />;
      case 'sales':
        return <SalesSection />;
      case 'reports':
        return <ReportsSection />;
      case 'sync':
        return <SyncSection />;
      case 'settings':
        return <SettingsSection />;
      case 'accounts':
        return <AccountsAndPermissions />;
      default:
        return <RetailerDashboard />;
    }
  };

  return (
    <>
      <AnimatePresence>
        {!isSessionAuthenticated && securitySettings.isLocked && (
          <LockScreen onUnlock={() => setIsSessionAuthenticated(true)} />
        )}
      </AnimatePresence>
      
      <Shell activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderContent()}
      </Shell>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <NavigationManager />
    </AppProvider>
  );
}
