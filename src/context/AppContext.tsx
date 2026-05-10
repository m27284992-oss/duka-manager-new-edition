import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { database } from '../database';

export type UserProfile = 'retailer';

export interface Product {
  id: string;
  shopId: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  minStockLevel: number;
  price: number;
  costPrice: number;
  unit: string;
  shelfLocation?: string;
  barcode?: string;
  supplier?: string;
  color?: string;
  size?: string;
  expiryDate?: string;
}

export interface Order {
  id: string;
  shopId: string;
  productId: string;
  productName: string;
  quantity: number;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled';
  date: string;
  type: 'inbound' | 'outbound';
  customer?: string;
  supplier?: string;
}

export type PaymentMethod = 'cash' | 'credit' | 'mobile_money';

export interface Sale {
  id: string;
  shopId: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  customerName?: string;
  customerContact?: string;
  paidAmount?: number;
  soldBy: string;
  date: string;
}

export type UserRole = 'admin' | 'staff';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  isOnline: boolean;
}

export interface BusinessProfile {
  id: string;
  shopName: string;
  ownerName: string;
  ownerEmail: string;
  location: string;
  type: UserProfile;
}

export interface SecuritySettings {
  isLocked: boolean;
  pin: string | null;
  adminPassword?: string | null;
  biometricsEnabled: boolean;
}

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  user: User | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
  isSyncing: boolean;
  syncData: () => Promise<void>;
  products: Product[];
  setProducts: (products: Product[]) => void;
  orders: Order[];
  setOrders: (orders: Order[]) => void;
  sales: Sale[];
  setSales: (sales: Sale[]) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  categories: string[];
  addCategory: (category: string) => void;
  deleteCategory: (category: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addOrder: (order: Omit<Order, 'id'>) => void;
  addSale: (sale: Omit<Sale, 'id' | 'shopId'>) => void;
  updateSale: (id: string, updates: Partial<Sale>) => void;
  employees: any[];
  addEmployee: (employee: any) => void;
  deleteEmployee: (id: string) => void;
  shops: BusinessProfile[];
  currentShopId: string;
  setShops: (shops: BusinessProfile[]) => void;
  setCurrentShopId: (id: string) => void;
  addShop: (shop: Omit<BusinessProfile, 'id'>) => void;
  updateShop: (id: string, updates: Partial<BusinessProfile>) => void;
  deleteShop: (id: string) => void;
  currentShop: BusinessProfile | undefined;
  securitySettings: SecuritySettings;
  setSecuritySettings: (settings: SecuritySettings) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  resetApp: () => Promise<void>;
  adminSignIn: (password: string) => Promise<boolean>;
  signInWithCredentials: (email: string, password: string) => Promise<boolean>;
  setAdminPassword: (password: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialProducts: Product[] = [
  { id: '1', shopId: 'shop-1', name: 'Premium Coffee Beans', sku: 'COF-001', category: 'Beverage', quantity: 150, minStockLevel: 20, price: 15.99, costPrice: 10.00, unit: 'kg', shelfLocation: 'A1', barcode: '123456789', supplier: 'Global Beans Co.', color: 'Brown', size: '1kg' },
  { id: '2', shopId: 'shop-1', name: 'Organic Green Tea', sku: 'TEA-002', category: 'Beverage', quantity: 80, minStockLevel: 15, price: 12.50, costPrice: 8.00, unit: 'pack', shelfLocation: 'A2', barcode: '987654321', supplier: 'Tea Gardens Inc.', color: 'Green', size: '250g' },
  { id: '3', shopId: 'shop-1', name: 'Dark Chocolate Bar', sku: 'CHO-003', category: 'Food', quantity: 12, minStockLevel: 20, price: 4.99, costPrice: 3.00, unit: 'pcs', shelfLocation: 'B1', barcode: '456123789', supplier: 'Sweet Delights', color: 'Dark', size: '100g' },
  { id: '4', shopId: 'shop-1', name: 'Artisan Sourdough', sku: 'BAK-004', category: 'Food', quantity: 5, minStockLevel: 10, price: 6.50, costPrice: 4.00, unit: 'loaf', shelfLocation: 'C1', barcode: '789456123', supplier: 'City Bakery', color: 'Golden', size: 'Large' },
];

const initialOrders: Order[] = [
  { id: 'o1', shopId: 'shop-1', productId: '1', productName: 'Premium Coffee Beans', quantity: 50, status: 'delivered', date: '2024-05-01', type: 'inbound', supplier: 'Global Beans Co.' },
  { id: 'o2', shopId: 'shop-1', productId: '3', productName: 'Dark Chocolate Bar', quantity: 20, status: 'pending', date: '2024-05-07', type: 'inbound', supplier: 'Sweet Delights' },
];

const initialSales: Sale[] = [
  { id: 's1', shopId: 'shop-1', productId: '1', productName: 'Premium Coffee Beans', quantity: 2, totalPrice: 31.98, paymentMethod: 'cash', soldBy: 'Admin', date: '2024-05-08' },
  { id: 's2', shopId: 'shop-1', productId: '2', productName: 'Organic Green Tea', quantity: 1, totalPrice: 12.50, paymentMethod: 'mobile_money', soldBy: 'Admin', date: '2024-05-08' },
];

const initialShops: BusinessProfile[] = [
  {
    id: 'shop-1',
    shopName: 'Main Retail Outlet',
    ownerName: 'Admin User',
    ownerEmail: 'admin@stocksync.com',
    location: 'Central Plaza, Kampala',
    type: 'retailer'
  }
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('stockSync_theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('stockSync_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [isSyncing, setIsSyncing] = useState(false);

  const isAdmin = user?.role === 'admin';

  const signIn = async () => {
    // Simulated Google Sign In
    const mockUser: User = {
      uid: 'mock-123',
      email: 'admin@stocksync.com',
      displayName: 'Admin User',
      role: 'admin',
      isOnline: true
    };
    setUser(mockUser);
    localStorage.setItem('stockSync_user', JSON.stringify(mockUser));
  };

  const signOut = async () => {
    setUser(null);
    localStorage.removeItem('stockSync_user');
    setIsAuthenticated(false);
  };

  const syncData = async () => {
    if (!user || !currentShopId) return;
    setIsSyncing(true);
    try {
      // 1. Initialize and run P2P sync (simulation)
      const { p2pSyncService } = await import('../services/p2pSyncService');
      p2pSyncService.initialize(currentShopId, isAdmin);
      
      // 2. Trigger cloud sync if online
      const { syncWithCloud } = await import('../services/cloudSyncService');
      await syncWithCloud();
      
      // Simulate some processing time
      await new Promise(resolve => setTimeout(resolve, 1500));
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('stockSync_profile');
    return (saved as UserProfile) || 'retailer';
  });

  useEffect(() => {
    localStorage.setItem('stockSync_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('stockSync_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('stockSync_orders');
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('stockSync_sales');
    return saved ? JSON.parse(saved) : initialSales;
  });

  const [shops, setShops] = useState<BusinessProfile[]>(() => {
    const saved = localStorage.getItem('stockSync_shops');
    return saved ? JSON.parse(saved) : initialShops;
  });

  const [currentShopId, setCurrentShopId] = useState<string>(() => {
    const saved = localStorage.getItem('stockSync_currentShopId');
    return saved || 'shop-1';
  });

  const currentShop = shops.find(s => s.id === currentShopId) || shops[0];

  useEffect(() => {
    if (currentShop) {
      setProfile(currentShop.type);
    }
  }, [currentShop]);

  useEffect(() => {
    localStorage.setItem('stockSync_shops', JSON.stringify(shops));
  }, [shops]);

  useEffect(() => {
    localStorage.setItem('stockSync_currentShopId', currentShopId);
  }, [currentShopId]);

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(() => {
    const saved = localStorage.getItem('stockSync_securitySettings');
    return saved ? JSON.parse(saved) : {
      isLocked: false,
      pin: null,
      adminPassword: null,
      biometricsEnabled: false
    };
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !securitySettings.pin && !securitySettings.adminPassword; // If no PIN/Password, start authenticated
  });

  const adminSignIn = async (password: string) => {
    // Check against stored admin password or fallback to default for first run
    const targetPassword = securitySettings.adminPassword || 'admin123';
    
    if (password === targetPassword) {
      const mockUser: User = {
        uid: 'admin-0',
        email: 'admin@stocksync.com',
        displayName: 'Owner',
        role: 'admin',
        isOnline: true
      };
      setUser(mockUser);
      localStorage.setItem('stockSync_user', JSON.stringify(mockUser));
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const signInWithCredentials = async (email: string, password: string) => {
    const targetPassword = securitySettings.adminPassword || 'admin123';
    if (email.includes('@') && password === targetPassword) {
      const mockUser: User = {
        uid: `user-${Math.random().toString(36).substr(2, 5)}`,
        email: email,
        displayName: email.split('@')[0],
        role: 'admin',
        isOnline: true
      };
      setUser(mockUser);
      localStorage.setItem('stockSync_user', JSON.stringify(mockUser));
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const setAdminPassword = (password: string) => {
    setSecuritySettings(prev => ({
      ...prev,
      adminPassword: password
    }));
  };

  const resetApp = async () => {
    try {
      // Clear data states immediately
      setProducts([]);
      setSales([]);
      setOrders([]);
      setEmployees([]);
      setShops(initialShops);
      setCurrentShopId('shop-1');
      setUser(null);
      setSecuritySettings({
        isLocked: false,
        pin: null,
        adminPassword: null,
        biometricsEnabled: false
      });
      setIsAuthenticated(false);

      // Clear WatermelonDB if method exists
      const db = database as any;
      if (typeof db.unsafeClearDatabase === 'function') {
        await db.unsafeClearDatabase();
      } else {
        console.warn('unsafeClearDatabase not found, clearing IndexedDB fallback');
        if (window.indexedDB) {
          window.indexedDB.deleteDatabase('StockSyncDB');
        }
      }

      // Clear localStorage
      localStorage.clear();
      
      // Force a page reload to reset all states to defaults
      window.location.reload();
      
      return Promise.resolve();
    } catch (error) {
      console.error('Reset failed:', error);
      // Fallback: still clear localStorage and reload as best effort
      localStorage.clear();
      window.location.reload();
      return Promise.resolve();
    }
  };

  const [activeTab, setActiveTab] = useState('dashboard');

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('stockSync_categories');
    return saved ? JSON.parse(saved) : ['Beverage', 'Food', 'Electronics', 'Apparel'];
  });

  const [employees, setEmployees] = useState<any[]>(() => {
    const saved = localStorage.getItem('stockSync_employees');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Staff', permissions: ['Sales', 'Stock view'], status: 'Active', devices: 1 },
      { id: '2', name: 'Sarah Smith', email: 'sarah@example.com', role: 'Manager', permissions: ['Sales', 'Stock edit', 'Reports'], status: 'Active', devices: 1 },
    ];
  });

  const addEmployee = (emp: any) => {
    setEmployees([...employees, { ...emp, id: Math.random().toString(36).substr(2, 9), status: 'Active', devices: 0 }]);
  };

  const deleteEmployee = (id: string) => {
    setEmployees(employees.filter(e => e.id !== id));
  };

  useEffect(() => {
    localStorage.setItem('stockSync_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('stockSync_profile', profile);
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('stockSync_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('stockSync_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('stockSync_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('stockSync_categories', JSON.stringify(categories));
  }, [categories]);

  const addShop = (shop: Omit<BusinessProfile, 'id'>) => {
    const newShop = { ...shop, id: Math.random().toString(36).substr(2, 9) };
    setShops([...shops, newShop]);
  };

  const updateShop = (id: string, updates: Partial<BusinessProfile>) => {
    setShops(shops.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteShop = (id: string) => {
    if (shops.length > 1) {
      const remaining = shops.filter(s => s.id !== id);
      setShops(remaining);
      
      // Clean up related data
      setProducts(prev => prev.filter(p => p.shopId !== id));
      setSales(prev => prev.filter(s => s.shopId !== id));
      setOrders(prev => prev.filter(o => o.shopId !== id));

      if (currentShopId === id) {
        setCurrentShopId(remaining[0].id);
      }
    }
  };

  const addCategory = (c: string) => {
    if (!categories.includes(c)) {
      setCategories([...categories, c]);
    }
  };

  const deleteCategory = (c: string) => {
    setCategories(categories.filter(cat => cat !== c));
  };

  const addProduct = (p: Omit<Product, 'id' | 'shopId'>) => {
    const newProduct = { ...p, id: Math.random().toString(36).substr(2, 9), shopId: currentShopId };
    setProducts([...products, newProduct]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(products.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const addOrder = (o: Omit<Order, 'id' | 'shopId'>) => {
    const newOrder = { ...o, id: Math.random().toString(36).substr(2, 9), shopId: currentShopId };
    setOrders([...orders, newOrder]);
  };

  const addSale = (s: Omit<Sale, 'id' | 'shopId'>) => {
    const newSale = { ...s, id: Math.random().toString(36).substr(2, 9), shopId: currentShopId, paidAmount: s.paymentMethod === 'credit' ? (s.paidAmount || 0) : s.totalPrice };
    setSales([...sales, newSale]);
    
    // Auto-decrement inventory on sale
    updateProduct(s.productId, { 
      quantity: Math.max(0, (products.find(p => p.id === s.productId)?.quantity || 0) - s.quantity) 
    });
  };

  const updateSale = (id: string, updates: Partial<Sale>) => {
    setSales(sales.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  return (
    <AppContext.Provider value={{
      theme, toggleTheme,
      profile, setProfile,
      user, signIn, signOut, isAdmin, isSyncing, syncData,
      products, setProducts,
      orders, setOrders,
      sales, setSales,
      activeTab, setActiveTab,
      categories, addCategory, deleteCategory,
      addProduct, updateProduct, deleteProduct,
      addOrder, addSale, updateSale,
      employees, addEmployee, deleteEmployee,
      shops, currentShopId, setShops, setCurrentShopId, addShop, updateShop, deleteShop, currentShop,
      securitySettings, setSecuritySettings,
      isAuthenticated, setIsAuthenticated,
      resetApp, adminSignIn, signInWithCredentials, setAdminPassword
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
