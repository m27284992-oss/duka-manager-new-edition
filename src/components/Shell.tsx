import React, { useState, useEffect } from 'react';
import { useApp, UserProfile } from '../context/AppContext';
import { SignInModal } from './SignInModal';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  FileOutput, 
  Settings, 
  Trash2,
  ChevronRight, 
  Store, 
  Factory,
  Bell,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  User,
  CreditCard,
  BarChart3,
  Clock,
  ChevronDown,
  Plus,
  Check,
  LifeBuoy,
  Lock,
  Cloud,
  RefreshCw,
  LogIn,
  LogOut,
  Users,
  Banknote,
  CalendarDays,
  MapPin,
  Scissors,
  Utensils
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const NewShopModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const { addShop } = useApp();
  const [newShop, setNewShop] = useState({
    shopName: '',
    ownerName: '',
    ownerEmail: '',
    location: '',
    type: 'retail' as UserProfile
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newShop.shopName && newShop.ownerName) {
      addShop({ ...newShop });
      onClose();
      setNewShop({
        shopName: '',
        ownerName: '',
        ownerEmail: '',
        location: '',
        type: 'retail'
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Register New Outlet</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest"><Store className="w-3 h-3"/> Outlet Name</label>
            <input 
              required
              autoFocus
              type="text" 
              value={newShop.shopName}
              onChange={(e) => setNewShop({ ...newShop, shopName: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
              placeholder="e.g. Downtown Branch"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest"><User className="w-3 h-3"/> Owner/Manager Name</label>
            <input 
              required
              type="text" 
              value={newShop.ownerName}
              onChange={(e) => setNewShop({ ...newShop, ownerName: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest"><MapPin className="w-3 h-3"/> Location</label>
            <input 
              type="text" 
              value={newShop.location}
              onChange={(e) => setNewShop({ ...newShop, location: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
              placeholder="e.g. Kampala, Central"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Business Mode</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setNewShop({ ...newShop, type: 'retail' as UserProfile })}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                  newShop.type === 'retail' 
                    ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400' 
                    : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300'
                }`}
              >
                <Store className={`w-8 h-8 mb-2 transition-colors ${
                  newShop.type === 'retail' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'
                }`} />
                <span className="text-xs font-bold uppercase tracking-widest">Retail Mode</span>
              </button>
              <button
                type="button"
                onClick={() => setNewShop({ ...newShop, type: 'service' as UserProfile })}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                  newShop.type === 'service' 
                    ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400' 
                    : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300'
                }`}
              >
                <div className="flex gap-2 mb-2">
                  <Scissors className={`w-5 h-5 transition-colors ${
                    newShop.type === 'service' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'
                  }`} />
                  <Utensils className={`w-5 h-5 transition-colors ${
                    newShop.type === 'service' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'
                  }`} />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest">Service Mode</span>
              </button>
            </div>
          </div>
          <div className="pt-4">
            <button 
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all"
            >
              Confirm Registration
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
  collapsed?: boolean;
  isBottomNav?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ icon: Icon, label, active, onClick, collapsed, isBottomNav }) => {
  if (isBottomNav) {
    return (
      <button
        onClick={onClick}
        className={`flex flex-col items-center gap-1 flex-1 py-1 transition-colors ${
          active ? 'text-teal-600 dark:text-teal-500' : 'text-slate-400'
        }`}
      >
        <Icon className="w-6 h-6" />
        <span className="text-[10px] font-medium">{label}</span>
        {active && <div className="w-1 h-1 bg-teal-600 dark:bg-teal-500 rounded-full mt-0.5" />}
      </button>
    );
  }

  return (
    <div className="relative group w-full">
      <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 text-sm font-medium ${
          active 
            ? 'bg-teal-50 text-teal-700 dark:bg-teal-900 dark:text-teal-400' 
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
        }`}
      >
        <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-teal-600' : 'text-slate-400'}`} />
        {!collapsed && <span className="whitespace-nowrap">{label}</span>}
      </button>
      {collapsed && (
        <div className="absolute left-16 top-1/2 -translate-y-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity font-bold z-50 whitespace-nowrap shadow-xl uppercase tracking-wider">
          {label}
        </div>
      )}
    </div>
  );
};

export const Shell = ({ children, activeTab, setActiveTab }: { 
  children: React.ReactNode, 
  activeTab: string, 
  setActiveTab: (tab: string) => void 
}) => {
    const { 
      theme, 
      toggleTheme, 
      shops, 
      currentShopId, 
      setCurrentShopId, 
      currentShop,
      securitySettings,
      setSecuritySettings,
      currentUser,
      googleUser,
      signOut,
      lockApp,
      isAdmin,
      isSyncing,
      syncData,
      deleteShop
    } = useApp();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [avatarError, setAvatarError] = useState(false);

    useEffect(() => {
      setAvatarError(false);
    }, [googleUser?.photoURL]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShopMenuOpen, setIsShopMenuOpen] = useState(false);
  const [isNewShopModalOpen, setIsNewShopModalOpen] = useState(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [shopToDelete, setShopToDelete] = useState<{ id: string, shopName: string } | null>(null);

  if (!currentShop || !currentUser) return null;

  const role = currentUser.role;

  // Filter tabs based on role
  const allMenuItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard, roles: ['owner', 'manager', 'staff'] },
    ...(currentShop.type === 'service' ? [{ id: 'bookings', label: 'Bookings', icon: CalendarDays, roles: ['owner', 'manager', 'staff'] }] : []),
    { id: 'sales', label: currentShop.type === 'service' ? 'Income' : 'Sales', icon: ShoppingCart, roles: ['owner', 'manager', 'staff'] },
    ...(currentShop.type === 'service' ? [{ id: 'services', label: 'Packages', icon: Package, roles: ['owner', 'manager', 'staff'] }] : [{ id: 'inventory', label: 'Stock', icon: Package, roles: ['owner', 'manager', 'staff'] }]),
    { id: 'expenses', label: 'Expenses', icon: Banknote, roles: ['owner', 'manager'] },
    { id: 'credit', label: 'Credit', icon: Clock, roles: ['owner', 'manager'] },
    { id: 'reports', label: 'Reports', icon: BarChart3, roles: ['owner', 'manager'] },
    { id: 'accounts', label: 'Accounts', icon: Users, roles: ['owner'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles?.includes(role));

  const showSettings = role === 'owner';
  const showSync = role === 'owner';

  return (
    <div className="h-screen bg-white dark:bg-[#050a11] flex flex-col md:flex-row font-sans transition-colors duration-300 overflow-hidden">
        {/* Syncing Overlay */}
        <AnimatePresence>
          {isSyncing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-white/60 dark:bg-slate-900/60 backdrop-blur-[2px] flex flex-col items-center justify-center"
            >
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 flex flex-col items-center gap-4">
                <div className="w-12 h-12 bg-teal-50 dark:bg-teal-900/20 rounded-full flex items-center justify-center relative">
                  <Cloud className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="absolute inset-0 border-2 border-transparent border-t-teal-500 rounded-full"
                  />
                </div>
                <div className="text-center">
                  <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-1">Syncing Business Data</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Everything is saved under your account</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside 
        className={`hidden md:flex flex-col bg-white dark:bg-[#0c1522] border-r border-slate-200 dark:border-slate-800 transition-all duration-300 h-full ${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="p-4">
          <div className="relative">
            <button 
              onClick={() => {
                if (role === 'owner') setIsShopMenuOpen(!isShopMenuOpen)
              }}
              className={`flex items-center gap-3 w-full p-2.5 rounded-xl border transition-all duration-300 ${
                isShopMenuOpen 
                ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-900/20' 
                : 'border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0 shadow-lg shadow-teal-600/20">
                {currentShop.shopName.charAt(0)}
              </div>
              {!isSidebarCollapsed && (
                <div className="flex-1 text-left min-w-0">
                  <p className="font-black text-xs text-slate-900 dark:text-white truncate uppercase tracking-widest">{currentShop.shopName}</p>
                  <p className="text-[9px] font-bold text-slate-400 truncate uppercase">{currentShop.type}</p>
                </div>
              )}
              {!isSidebarCollapsed && role === 'owner' && (
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isShopMenuOpen ? 'rotate-180' : ''}`} />
              )}
            </button>

            <AnimatePresence>
              {isShopMenuOpen && !isSidebarCollapsed && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-[#0c1522] border border-slate-100 dark:border-slate-800 rounded-xl shadow-2xl z-[100] overflow-hidden"
                >
                  <div className="p-2 max-h-[250px] overflow-y-auto no-scrollbar">
                    {shops.map(shop => (
                      <div
                        key={shop.id}
                        onClick={() => {
                          setCurrentShopId(shop.id);
                          setIsShopMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-lg transition-all mb-1 cursor-pointer ${
                          currentShopId === shop.id 
                          ? 'bg-teal-50 dark:bg-teal-900/30 border border-teal-100 dark:border-teal-900/50' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                        }`}
                      >
                        <div className={`w-7 h-7 rounded flex items-center justify-center font-bold text-[10px] sm:text-xs ${currentShopId === shop.id ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                          {shop.shopName.charAt(0)}
                        </div>
                        <div className="flex-1 text-left">
                          <p className={`text-[10px] font-black uppercase tracking-tight ${currentShopId === shop.id ? 'text-teal-700 dark:text-teal-400' : 'text-slate-600 dark:text-slate-300'}`}>{shop.shopName}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase">{shop.type}</p>
                        </div>
                        {shops.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShopToDelete({ id: shop.id, shopName: shop.shopName });
                            }}
                            className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {role === 'owner' && (
                    <button 
                      onClick={() => { setIsNewShopModalOpen(true); setIsShopMenuOpen(false); }}
                      className="w-full p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-2 text-[10px] font-black text-teal-600 uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Shop
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>



        <nav className="flex-1 px-3 space-y-1 relative">
          {menuItems.map((item) => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={activeTab === item.id}
              onClick={() => setActiveTab(item.id)}
              collapsed={isSidebarCollapsed}
            />
          ))}
          {showSettings && (
            <NavItem
              icon={Settings}
              label="Settings"
              active={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
              collapsed={isSidebarCollapsed}
            />
          )}
        </nav>

    <div className="p-6 mt-auto space-y-2">
          <NavItem
            icon={LifeBuoy}
            label="Support"
            active={activeTab === 'support'}
            onClick={() => setActiveTab('support')}
            collapsed={isSidebarCollapsed}
          />

                  <NavItem
                    icon={Lock}
                    label="Switch User"
                    active={false}
                    onClick={() => {
                      lockApp();
                    }}
                    collapsed={isSidebarCollapsed}
                  />

          <button 
             onClick={toggleTheme}
             className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50 transition-all text-sm font-medium"
          >
             {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
             {!isSidebarCollapsed && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
          </button>

          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="w-full text-[10px] font-bold text-slate-400 hover:text-teal-600 transition-colors py-2 flex items-center justify-center uppercase tracking-wider border border-transparent hover:border-slate-100 dark:hover:border-slate-800 rounded-lg transition-all"
          >
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : 'Collapse Sidebar'}
          </button>
        </div>
      </aside>

        <NewShopModal 
          isOpen={isNewShopModalOpen} 
          onClose={() => setIsNewShopModalOpen(false)} 
        />
        <DeleteConfirmationModal
          isOpen={!!shopToDelete}
          onClose={() => setShopToDelete(null)}
          shopName={shopToDelete?.shopName || ''}
          onConfirm={() => shopToDelete && deleteShop(shopToDelete.id)}
        />
        <SignInModal 
          isOpen={isSignInModalOpen} 
          onClose={() => setIsSignInModalOpen(false)} 
        />

      {/* Mobile/Tablet Header and Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="bg-slate-50 dark:bg-[#050a11] h-16 flex items-center justify-between px-6 sticky top-0 z-40 shrink-0 border-b border-slate-200 dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden text-slate-500 dark:text-slate-400"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg md:text-xl font-black text-slate-900 dark:text-white truncate max-w-[200px] md:max-w-md uppercase tracking-tight">
              {activeTab === 'dashboard' 
                ? currentShop.shopName 
                : activeTab === 'sales' ? (currentShop.type === 'service' ? 'Income' : 'Sales')
                : activeTab === 'inventory' ? 'Stock'
                : activeTab === 'services' ? 'Packages'
                : activeTab === 'credit' ? 'Credit'
                : activeTab === 'reports' ? 'Reports'
                : activeTab === 'settings' ? 'Settings'
                : activeTab === 'sync' ? 'Sync'
                : activeTab === 'accounts' ? 'Accounts'
                : activeTab === 'bookings' ? 'Bookings'
                : activeTab
              }
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {showSync && (
              <button 
                onClick={syncData}
                disabled={isSyncing}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-100 dark:border-emerald-800 transition-all"
              >
                <Cloud className={`w-3.5 h-3.5 ${isSyncing ? 'animate-pulse' : ''}`} />
                {isSyncing ? 'Syncing' : 'Back Up'}
              </button>
            )}
            
            <button 
              id="header-switch-user-btn"
              onClick={() => lockApp()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-teal-500/25 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-sm hover:bg-teal-100/50 dark:hover:bg-teal-900/30"
            >
              <LogOut className="w-3 h-3" />
              <span>Switch User</span>
            </button>
            
            <div className="relative group">
              <button 
                onClick={() => lockApp()}
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all active:scale-95 group-hover:ring-2 group-hover:ring-teal-500/50 relative ${(googleUser?.photoURL && !avatarError) ? '' : 'bg-teal-600 border-teal-500 text-white'} shadow-lg shadow-teal-500/20 overflow-hidden`}
              >
                {(googleUser?.photoURL && !avatarError) ? (
                  <img 
                    src={googleUser.photoURL} 
                    alt="Profile" 
                    className="w-full h-full object-cover" 
                    onError={() => setAvatarError(true)}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="font-black text-sm uppercase">
                    {(currentShop?.ownerName || currentUser?.name || 'A').trim().charAt(0)}
                  </span>
                )}
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-[#050a11] rounded-full shadow-sm" />
              </button>
              <div className="absolute right-0 top-full mt-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                 <div className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded shadow-xl whitespace-nowrap">
                   {currentUser?.name} - Lock / Switch User
                 </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto px-4 md:px-8 pb-24 md:pb-8 bg-slate-50 dark:bg-[#050a11] transition-colors">
          <div className="w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-[#0c1522] border-t border-slate-100 dark:border-slate-800 px-1 py-1 flex items-center justify-around z-50">
          <NavItem icon={LayoutDashboard} label="Home" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} isBottomNav />
          <NavItem icon={ShoppingCart} label={currentShop.type === 'service' ? 'Income' : 'Sales'} active={activeTab === 'sales'} onClick={() => setActiveTab('sales')} isBottomNav />
          <NavItem icon={Package} label={currentShop.type === 'service' ? 'Packages' : 'Stock'} active={activeTab === (currentShop.type === 'service' ? 'services' : 'inventory')} onClick={() => setActiveTab(currentShop.type === 'service' ? 'services' : 'inventory')} isBottomNav />
          <NavItem icon={Clock} label="Credit" active={activeTab === 'credit'} onClick={() => setActiveTab('credit')} isBottomNav />
          <NavItem icon={BarChart3} label="Reports" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} isBottomNav />
        </nav>
      </div>

      {/* Mobile Drawer (Settings/Workspace toggle) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 md:hidden"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-white dark:bg-[#0c1522] z-[60] md:hidden flex flex-col p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                    <Store className="text-white w-5 h-5" />
                  </div>
                  <h1 className="font-bold text-xl text-slate-900 dark:text-white truncate max-w-[160px]">
                    {currentShop.shopName}
                  </h1>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)}>
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              {role === 'owner' && (
                <div className="mb-2">
                   <div className="flex items-center justify-between mb-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Switch Shop</p>
                      <button 
                        onClick={() => {
                          setIsNewShopModalOpen(true);
                          setIsMobileMenuOpen(false);
                        }}
                        className="p-1 text-teal-600"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                   </div>
                   <div className="flex flex-col gap-2">
                      {shops.map(shop => (
                        <div
                          key={shop.id}
                          onClick={() => {
                            setCurrentShopId(shop.id);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                            currentShopId === shop.id 
                            ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20' 
                            : 'border-slate-100 dark:border-slate-800'
                          }`}
                        >
                           <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${currentShopId === shop.id ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400'}`}>
                              {shop.shopName.charAt(0)}
                           </div>
                           <div className="flex-1 text-left">
                              <p className={`text-sm font-bold truncate ${currentShopId === shop.id ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>{shop.shopName}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase">{shop.type}</p>
                           </div>
                           {shops.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShopToDelete({ id: shop.id, shopName: shop.shopName });
                              }}
                              className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      ))}
                   </div>
                </div>
              )}

              <nav className="flex-1 overflow-y-auto space-y-1 mb-2">
                {menuItems.map((item) => (
                  <NavItem
                    key={item.id}
                    icon={item.icon}
                    label={item.label}
                    active={activeTab === item.id}
                    onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                  />
                ))}
          {showSettings && (
            <NavItem
              icon={Settings}
              label="Settings"
              active={activeTab === 'settings'}
              onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); }}
            />
          )}
              </nav>

              <div className="mt-auto space-y-0.5 pt-2">
                <NavItem
                  icon={LifeBuoy}
                  label="Support"
                  active={activeTab === 'support'}
                  onClick={() => { setActiveTab('support'); setIsMobileMenuOpen(false); }}
                />

                  <NavItem
                    icon={Lock}
                    label="Switch User"
                    active={false}
                    onClick={() => {
                      lockApp();
                      setIsMobileMenuOpen(false);
                    }}
                  />

                <button 
                   onClick={toggleTheme}
                   className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-all text-sm font-medium"
                >
                   {theme === 'light' ? <Moon className="w-4 h-4 flex-shrink-0" /> : <Sun className="w-4 h-4 flex-shrink-0 text-slate-400" />}
                   <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                </button>
              </div>

              <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 text-center shrink-0">
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Dduka Manager v1.0</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
