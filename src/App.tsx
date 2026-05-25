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
import { ExpensesSection, BookingsSection, ServiceIncomeSection, ServicesCatalogSection } from './components/ServiceSections';
import { AccountsAndPermissions } from './components/AccountsAndPermissions';
import { LockScreen } from './components/LockScreen';
import { SignInModal } from './components/SignInModal';
import { AnimatePresence } from 'motion/react';

function NavigationManager() {
  const { activeTab, setActiveTab, currentUser, googleUser, isAuthReady, isOfflineMode } = useApp();

  const showSignIn = !googleUser && isAuthReady && !isOfflineMode;
  const showLock = !currentUser;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <RetailerDashboard />;
      case 'inventory':
        return <InventorySection />;
      case 'services':
        return <ServicesCatalogSection />;
      case 'credit':
        return <CreditSection />;
      case 'sales':
        return <SalesSection />;
      case 'expenses':
        return <ExpensesSection />;
      case 'bookings':
        return <BookingsSection />;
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
        {showSignIn && (
          <SignInModal isOpen={true} onClose={() => {}} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLock && (
          <LockScreen 
            onUnlock={() => {
              // Current User is already set inside LockScreen
            }} 
          />
        )}
      </AnimatePresence>
      
      {!showSignIn && !showLock && (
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
