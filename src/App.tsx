/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Shell } from './components/Shell';
import { UserGuide } from './components/UserGuide';
import { RetailerDashboard } from './components/Dashboards';
import { InventorySection, SalesSection, SettingsSection, ReportsSection, CreditSection, SyncSection } from './components/Sections';
import { AccountsAndPermissions } from './components/AccountsAndPermissions';
import { LockScreen } from './components/LockScreen';
import { AnimatePresence } from 'motion/react';

function NavigationManager() {
  const { activeTab, setActiveTab, securitySettings, user, isAuthenticated, setIsAuthenticated } = useApp();
  const [lockDismissed, setLockDismissed] = useState(false);

  // 1. Force Login if no user exists
  // 2. Force PIN if pin is set and not authenticated
  const showLock = !lockDismissed && (!user || (securitySettings.pin && !isAuthenticated));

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
      case 'support':
        return <UserGuide />;
      default:
        return <RetailerDashboard />;
    }
  };

  return (
    <>
      <AnimatePresence>
        {showLock && (
          <LockScreen 
            onUnlock={() => {
              setIsAuthenticated(true);
              setLockDismissed(false);
            }} 
            onClose={() => setLockDismissed(true)}
          />
        )}
      </AnimatePresence>
      
      {!showLock && (
        <Shell activeTab={activeTab} setActiveTab={setActiveTab}>
          {renderContent()}
        </Shell>
      )}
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
