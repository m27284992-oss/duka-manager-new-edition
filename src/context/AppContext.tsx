import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { database } from '../database';
import { PERMISSIONS, Role } from '../constants';
import * as firebase from '../services/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  collection, 
  query, 
  where, 
  getDocs, 
  serverTimestamp
} from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../services/firebase';

export type UserProfile = 'retail' | 'service';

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
  image?: string;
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

export type UserRole = 'owner' | 'manager' | 'staff';

export interface Expense {
  id: string;
  shopId: string;
  category: 'Operating' | 'Misc' | 'Purchase';
  description: string;
  amount: number;
  date: string;
  recordedBy: string;
}

export interface Booking {
  id: string;
  shopId: string;
  clientName: string;
  serviceOrProduct: string;
  date: string;
  time: string;
  amount: number; // total amount
  depositAmount?: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'paid' | 'unpaid' | 'deposit';
  recordedBy: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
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
  adminProtectionEnabled?: boolean;
  biometricsEnabled: boolean;
}

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  // Deprecated user properties to remove safely
  user: any;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  lockApp: () => void;
  isOfflineMode: boolean;
  setIsOfflineMode: (val: boolean) => void;
  isAdmin: boolean;
  isSyncing: boolean;
  syncData: () => Promise<void>;
  products: Product[];
  setProducts: (products: Product[]) => void;
  orders: Order[];
  setOrders: (orders: Order[]) => void;
  sales: Sale[];
  setSales: (sales: Sale[]) => void;
  expenses: Expense[];
  setExpenses: (expenses: Expense[]) => void;
  bookings: Booking[];
  setBookings: (bookings: Booking[]) => void;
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
  addExpense: (expense: Omit<Expense, 'id' | 'shopId'>) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  addBooking: (booking: Omit<Booking, 'id' | 'shopId'>) => void;
  updateBooking: (id: string, updates: Partial<Booking>) => void;
  deleteBooking: (id: string) => void;
  employees: any[];
  addEmployee: (employee: any) => void;
  updateEmployee: (id: string, updates: Partial<any>) => Promise<void>;
  deleteEmployee: (id: string) => void;
  roles: Role[];
  addRole: (role: Role) => void;
  updateRole: (role: Role) => void;
  deleteRole: (id: string) => void;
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
  googleUser: FirebaseUser | null;
  resetApp: () => Promise<void>;
  adminSignIn: (password: string) => Promise<boolean>;
  signInWithCredentials: (email: string, password: string) => Promise<boolean>;
  setAdminPassword: (password: string) => void;
  setAdminProtectionEnabled: (enabled: boolean) => void;
  isAuthReady: boolean;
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
    shopName: 'Dduka Main Shop',
    ownerName: 'Dduka Owner',
    ownerEmail: 'owner@ddukamanager.com',
    location: 'Central Plaza',
    type: 'retail'
  }
];

const initialEmployees: any[] = [
  { id: 'owner-1', name: 'Owner', role: 'owner', pin: '0000', status: 'Active', devices: 1, permissions: ['all'] },
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'staff', permissions: ['Sales', 'Stock view'], status: 'Active', devices: 1, pin: '1111' },
  { id: '2', name: 'Sarah Smith', email: 'sarah@example.com', role: 'manager', permissions: ['Sales', 'Stock edit', 'Reports'], status: 'Active', devices: 1, pin: '2222' },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('ddukaManager_theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ddukaManager_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isAuthenticatedState, setIsAuthenticatedState] = useState(false);

  const [isOfflineMode, setIsOfflineModeState] = useState<boolean>(() => {
    return localStorage.getItem('ddukaManager_isOfflineMode') === 'true';
  });

  const setIsOfflineMode = (val: boolean) => {
    setIsOfflineModeState(val);
    localStorage.setItem('ddukaManager_isOfflineMode', String(val));
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebase.auth, async (user) => {
      setGoogleUser(user);
      setIsAuthenticatedState(!!user);
      setIsAuthReady(true);
      
      if (user) {
        // Data loading is now handled by a single useEffect below
      } else {
        // Restore local data instead of clearing to empty when Google user is signed out
        const savedShops = localStorage.getItem('ddukaManager_shops');
        setShops(savedShops ? JSON.parse(savedShops) : initialShops);
        
        const savedEmp = localStorage.getItem('ddukaManager_employees');
        let parsedEmp = null;
        if (savedEmp) {
          try {
            parsedEmp = JSON.parse(savedEmp);
          } catch (e) {
            console.error(e);
          }
        }
        setEmployees(parsedEmp && parsedEmp.length > 0 ? parsedEmp : initialEmployees);
        
        setCurrentUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const loadBusinessData = async (ownerId: string) => {
    const bizPath = `businesses/${ownerId}`;
    try {
      const bizRef = doc(firebase.db, 'businesses', ownerId);
      const bizSnap = await getDoc(bizRef);
      
      if (bizSnap.exists()) {
        const branchesRef = collection(firebase.db, 'businesses', ownerId, 'branches');
        const branchesSnap = await getDocs(branchesRef);
        const branches = branchesSnap.docs.map(d => ({ id: d.id, ...d.data() } as BusinessProfile));
        if (branches.length > 0) setShops(branches);

        const staffRef = collection(firebase.db, 'businesses', ownerId, 'staff');
        const staffSnap = await getDocs(staffRef);
        let staff = staffSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        if (staff.length === 0) {
          const ownerStaff = {
            businessId: ownerId,
            name: 'Owner',
            role: 'owner',
            pin: '0000',
            status: 'Active'
          };
          const newStaffRef = doc(collection(firebase.db, 'businesses', ownerId, 'staff'));
          await setDoc(newStaffRef, ownerStaff);
          staff = [{ id: newStaffRef.id, ...ownerStaff }];
        }
        setEmployees(staff);
      } else {
        // First time setup - create default business and branch
        const defaultBiz = {
          ownerId,
          ownerEmail: firebase.auth.currentUser?.email || '',
          name: 'My Business',
          createdAt: new Date().toISOString()
        };
        await setDoc(bizRef, defaultBiz);
        
        const defaultBranch = {
          businessId: ownerId,
          shopName: 'Main Shop',
          ownerName: 'Owner',
          ownerEmail: firebase.auth.currentUser?.email || '',
          type: 'retail' as UserProfile,
          location: '',
        };
        const branchRef = doc(collection(firebase.db, 'businesses', ownerId, 'branches'));
        await setDoc(branchRef, defaultBranch);
        setShops([{ id: branchRef.id, ...defaultBranch } as BusinessProfile]);
        setCurrentShopId(branchRef.id);

        // Add owner as a staff member with a default PIN
        const ownerStaff = {
          businessId: ownerId,
          name: 'Owner',
          role: 'owner',
          pin: '0000',
          status: 'Active'
        };
        const staffRef = doc(collection(firebase.db, 'businesses', ownerId, 'staff'));
        await setDoc(staffRef, ownerStaff);
        setEmployees([{ id: staffRef.id, ...ownerStaff }]);
      }
    } catch (error) {
      // Only report if it's not a common initialization error
      if (error instanceof Error && error.message.includes('insufficient')) {
        handleFirestoreError(error, OperationType.GET, bizPath);
      }
    }
  };

  const isAdmin = currentUser?.role === 'owner';

  const signIn = async () => {
    try {
      await firebase.signInWithGoogle();
      setIsOfflineMode(false);
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };
  
  const signOut = async () => {
    await firebase.signOut();
    setCurrentUser(null);
    localStorage.removeItem('ddukaManager_currentUser');
    setIsAuthenticatedState(false);
    setIsOfflineMode(false);
  };

  const lockApp = () => {
    setCurrentUser(null);
    localStorage.removeItem('ddukaManager_currentUser');
  };

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ddukaManager_currentUser', JSON.stringify(currentUser));
      syncData();
    }
  }, [currentUser]);

  const syncData = async () => {
    if (!currentUser || !currentShopId) return;
    setIsSyncing(true);
    try {
      // Trigger cloud sync if online
      const { syncWithCloud } = await import('../services/cloudSyncService');
      await syncWithCloud();
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('ddukaManager_profile');
    return (saved as UserProfile) || 'retail';
  });

  useEffect(() => {
    localStorage.setItem('ddukaManager_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('ddukaManager_products');
    const parsed = saved ? JSON.parse(saved) : initialProducts;
    // Ensure uniqueness by ID
    const unique = new Map();
    parsed.forEach((p: Product) => {
      if (p.id) unique.set(p.id, p);
    });
    return Array.from(unique.values());
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('ddukaManager_orders');
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('ddukaManager_sales');
    return saved ? JSON.parse(saved) : initialSales;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('ddukaManager_expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('ddukaManager_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  const [shops, setShops] = useState<BusinessProfile[]>(() => {
    const saved = localStorage.getItem('ddukaManager_shops');
    return saved ? JSON.parse(saved) : initialShops;
  });

  const [currentShopId, setCurrentShopId] = useState<string>(() => {
    const saved = localStorage.getItem('ddukaManager_currentShopId');
    return saved || 'shop-1';
  });

  const currentShop = shops.find(s => s.id === currentShopId) || shops[0];

  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (currentShop) {
      setProfile(currentShop.type);
    }
  }, [currentShop]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_shops', JSON.stringify(shops));
  }, [shops]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_currentShopId', currentShopId);
  }, [currentShopId]);

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(() => {
    const saved = localStorage.getItem('ddukaManager_securitySettings');
    return saved ? JSON.parse(saved) : {
      isLocked: false,
      pin: null,
      adminPassword: null,
      adminProtectionEnabled: false,
      biometricsEnabled: false
    };
  });

  useEffect(() => {
    localStorage.setItem('ddukaManager_securitySettings', JSON.stringify(securitySettings));
  }, [securitySettings]);

  const [isAuthenticatedOld, setIsAuthenticatedOld] = useState(() => {
    return false; // Deprecated
  });

  const adminSignIn = async (password: string) => {
    return false; // Deprecated
  };

  const signInWithCredentials = async (email: string, password: string) => {
    return false; // Deprecated
  };

  const setAdminPassword = (password: string) => {
    setSecuritySettings(prev => ({
      ...prev,
      adminPassword: password
    }));
  };

  const setAdminProtectionEnabled = (enabled: boolean) => {
    setSecuritySettings(prev => ({
      ...prev,
      adminProtectionEnabled: enabled
    }));
  };

  const resetApp = async () => {
    try {
      // Clear data states immediately
      setProducts([]);
      setSales([]);
      setOrders([]);
      setExpenses([]);
      setBookings([]);
      setEmployees([]);
      setShops(initialShops);
      setCurrentShopId('shop-1');
      setCurrentUser(null);
      setSecuritySettings({
        isLocked: false,
        pin: null,
        adminPassword: null,
        biometricsEnabled: false
      });
      setIsAuthenticatedState(false);

      // Clear WatermelonDB if method exists
      const db = database as any;
      if (typeof db.unsafeClearDatabase === 'function') {
        await db.unsafeClearDatabase();
      } else {
        console.warn('unsafeClearDatabase not found, clearing IndexedDB fallback');
        if (window.indexedDB) {
          window.indexedDB.deleteDatabase('DdukaManagerDB');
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

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('ddukaManager_categories');
    return saved ? JSON.parse(saved) : ['Beverage', 'Food', 'General'];
  });

  const [activeTab, setActiveTab] = useState('dashboard');

  const [investmentGoal, setInvestmentGoal] = useState<number>(() => {
    const saved = localStorage.getItem('ddukaManager_investmentGoal');
    return saved ? JSON.parse(saved) : 0;
  });

  useEffect(() => {
    localStorage.setItem('ddukaManager_investmentGoal', JSON.stringify(investmentGoal));
  }, [investmentGoal]);

  const updateInvestmentGoal = async (goal: number) => {
    setInvestmentGoal(goal);
    if (googleUser) {
      await setDoc(doc(firebase.db, 'businesses', googleUser.uid), { investmentGoal: goal }, { merge: true });
    }
  };

  const [employees, setEmployees] = useState<any[]>(() => {
    const saved = localStorage.getItem('ddukaManager_employees');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Error parsing employees from localStorage:', e);
      }
    }
    return initialEmployees;
  });

  const [roles, setRoles] = useState<Role[]>(() => {
    const saved = localStorage.getItem('ddukaManager_roles');
    return saved ? JSON.parse(saved) : [
      { id: 'admin', name: 'Administrator', permissions: Object.values(PERMISSIONS) },
      { id: 'staff', name: 'Staff', permissions: [PERMISSIONS.SALES] },
    ];
  });

  const addRole = (role: Role) => setRoles([...roles, role]);
  const updateRole = (role: Role) => setRoles(roles.map(r => r.id === role.id ? role : r));
  const deleteRole = (id: string) => setRoles(roles.filter(r => r.id !== id));

  useEffect(() => {
    localStorage.setItem('ddukaManager_roles', JSON.stringify(roles));
  }, [roles]);

  const addEmployee = async (emp: any) => {
    if (googleUser) {
      const staffRef = doc(collection(firebase.db, 'businesses', googleUser.uid, 'staff'));
      const newStaff = { ...emp, id: staffRef.id, businessId: googleUser.uid, branchId: currentShopId };
      await setDoc(staffRef, newStaff);
      setEmployees([...employees, newStaff]);
    } else {
      setEmployees([...employees, { ...emp, id: Math.random().toString(36).substr(2, 9), status: 'Active', devices: 0 }]);
    }
  };

  const updateEmployee = async (id: string, updates: Partial<any>) => {
    if (googleUser) {
      await updateDoc(doc(firebase.db, 'businesses', googleUser.uid, 'staff', id), updates);
    }
    setEmployees(employees.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteEmployee = async (id: string) => {
    if (googleUser) {
      await deleteDoc(doc(firebase.db, 'businesses', googleUser.uid, 'staff', id));
    }
    setEmployees(employees.filter(e => e.id !== id));
  };

  useEffect(() => {
    localStorage.setItem('ddukaManager_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_profile', profile);
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('ddukaManager_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    const loadFirestoreData = async () => {
      if (googleUser) {
        setIsSyncing(true);
        const basePath = `businesses/${googleUser.uid}`;
        try {
          // First, load basic business data and ensure it exists
          await loadBusinessData(googleUser.uid);

          // Parallize loading for major collections
          const [productsSnap, salesSnap, expensesSnap, bookingsSnap, ordersSnap, businessDoc] = await Promise.all([
            getDocs(collection(firebase.db, 'businesses', googleUser.uid, 'products')),
            getDocs(collection(firebase.db, 'businesses', googleUser.uid, 'sales')),
            getDocs(collection(firebase.db, 'businesses', googleUser.uid, 'expenses')),
            getDocs(collection(firebase.db, 'businesses', googleUser.uid, 'bookings')),
              getDocs(collection(firebase.db, 'businesses', googleUser.uid, 'orders')),
              getDoc(doc(firebase.db, 'businesses', googleUser.uid))
            ]);

          setProducts(productsSnap.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Product[]);
          setSales(salesSnap.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Sale[]);
          setExpenses(expensesSnap.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Expense[]);
          setBookings(bookingsSnap.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Booking[]);
          setOrders(ordersSnap.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Order[]);

          if (businessDoc.exists()) {
            const data = businessDoc.data();
            if (data.investmentGoal) setInvestmentGoal(data.investmentGoal);
            if (data.categories) setCategories(data.categories);
          }
        } catch (error) {
          if (error instanceof Error && error.message.includes('insufficient')) {
            handleFirestoreError(error, OperationType.GET, basePath);
          }
        } finally {
          setIsSyncing(false);
        }
      }
    };

    loadFirestoreData();
  }, [googleUser]);

  const addShop = async (shop: Omit<BusinessProfile, 'id'>) => {
    if (googleUser) {
      const branchRef = doc(collection(firebase.db, 'businesses', googleUser.uid, 'branches'));
      const newShop = { ...shop, id: branchRef.id, businessId: googleUser.uid };
      await setDoc(branchRef, newShop);
      setShops([...shops, newShop as BusinessProfile]);
      setCurrentShopId(newShop.id);
    } else {
      const newShop = { ...shop, id: Math.random().toString(36).substr(2, 9) };
      setShops([...shops, newShop]);
      setCurrentShopId(newShop.id);
    }
  };

  const updateShop = async (id: string, updates: Partial<BusinessProfile>) => {
    if (googleUser) {
      await updateDoc(doc(firebase.db, 'businesses', googleUser.uid, 'branches', id), updates);
    }
    setShops(shops.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteShop = async (id: string) => {
    console.log('Attempting to delete shop:', id);
    if (shops.length > 1) {
      if (googleUser) {
        await deleteDoc(doc(firebase.db, 'businesses', googleUser.uid, 'branches', id));
      }
      const remaining = shops.filter(s => s.id !== id);
      setShops(remaining);
      console.log('Shop deleted from state', id);
      
      // Clean up related data
      setProducts(prev => prev.filter(p => p.shopId !== id));
      setSales(prev => prev.filter(s => s.shopId !== id));
      setOrders(prev => prev.filter(o => o.shopId !== id));
      setExpenses(prev => prev.filter(e => e.shopId !== id));
      setBookings(prev => prev.filter(b => b.shopId !== id));

      if (currentShopId === id) {
        setCurrentShopId(remaining[0].id);
      }
    } else {
      console.log('Cannot delete last shop');
    }
  };

  const addCategory = async (c: string) => {
    if (!categories.includes(c)) {
      const newCategories = [...categories, c];
      setCategories(newCategories);
      if (googleUser) {
        await setDoc(doc(firebase.db, 'businesses', googleUser.uid), { categories: newCategories }, { merge: true });
      }
    }
  };

  const deleteCategory = async (c: string) => {
    const newCategories = categories.filter(cat => cat !== c);
    setCategories(newCategories);
    if (googleUser) {
      await setDoc(doc(firebase.db, 'businesses', googleUser.uid), { categories: newCategories }, { merge: true });
    }
  };

  const addProduct = async (p: Omit<Product, 'id' | 'shopId'>) => {
    const productId = Math.random().toString(36).substr(2, 9);
    const newProduct = { ...p, id: productId, shopId: currentShopId };
    
    if (googleUser) {
      const productRef = doc(collection(firebase.db, 'businesses', googleUser.uid, 'products'), productId);
      await setDoc(productRef, { ...newProduct, businessId: googleUser.uid });
    }
    setProducts([...products, newProduct as Product]);
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    if (googleUser) {
      await updateDoc(doc(firebase.db, 'businesses', googleUser.uid, 'products', id), updates);
    }
    setProducts(products.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = async (id: string) => {
    if (googleUser) {
      await deleteDoc(doc(firebase.db, 'businesses', googleUser.uid, 'products', id));
    }
    setProducts(products.filter(p => p.id !== id));
  };

  const addOrder = async (o: Omit<Order, 'id' | 'shopId'>) => {
    const orderId = Math.random().toString(36).substr(2, 9);
    const newOrder = { ...o, id: orderId, shopId: currentShopId };
    
    if (googleUser) {
      const orderRef = doc(collection(firebase.db, 'businesses', googleUser.uid, 'orders'), orderId);
      await setDoc(orderRef, { ...newOrder, businessId: googleUser.uid });
    }
    setOrders([...orders, newOrder as Order]);
  };

  const updateOrder = async (id: string, updates: Partial<Order>) => {
    if (googleUser) {
      await updateDoc(doc(firebase.db, 'businesses', googleUser.uid, 'orders', id), updates);
    }
    setOrders(orders.map(o => o.id === id ? { ...o, ...updates } : o));
  };

  const deleteOrder = async (id: string) => {
    if (googleUser) {
      await deleteDoc(doc(firebase.db, 'businesses', googleUser.uid, 'orders', id));
    }
    setOrders(orders.filter(o => o.id !== id));
  };

  const addSale = async (s: Omit<Sale, 'id' | 'shopId'>) => {
    const saleId = Math.random().toString(36).substr(2, 9);
    const newSale = { 
      ...s, 
      id: saleId, 
      shopId: currentShopId, 
      paidAmount: s.paymentMethod === 'credit' ? (s.paidAmount || 0) : s.totalPrice,
      customerName: s.customerName || ''
    };
    
    if (googleUser) {
      const saleRef = doc(collection(firebase.db, 'businesses', googleUser.uid, 'sales'), saleId);
      const dataToSave = { ...newSale, businessId: googleUser.uid };
      // Explicitly clean up undefined to avoid Firestore errors
      Object.keys(dataToSave).forEach(key => dataToSave[key as keyof typeof dataToSave] === undefined && delete dataToSave[key as keyof typeof dataToSave]);
      await setDoc(saleRef, dataToSave);
    }
    setSales([...sales, newSale as Sale]);
    
    // Auto-decrement inventory on sale
    const product = products.find(p => p.id === s.productId);
    if (product) {
      await updateProduct(s.productId, { 
        quantity: Math.max(0, product.quantity - s.quantity) 
      });
    }
  };

  const updateSale = async (id: string, updates: Partial<Sale>) => {
    if (googleUser) {
      // Explicitly clean up undefined in updates to avoid Firestore errors
      const cleanUpdates: Partial<Sale> = { ...updates };
      Object.keys(cleanUpdates).forEach(key => cleanUpdates[key as keyof typeof cleanUpdates] === undefined && delete cleanUpdates[key as keyof typeof cleanUpdates]);
      await updateDoc(doc(firebase.db, 'businesses', googleUser.uid, 'sales', id), cleanUpdates);
    }
    setSales(sales.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const addExpense = async (e: Omit<Expense, 'id' | 'shopId'>) => {
    const expenseId = Math.random().toString(36).substr(2, 9);
    const newExpense = { ...e, id: expenseId, shopId: currentShopId };
    
    if (googleUser) {
      const expenseRef = doc(collection(firebase.db, 'businesses', googleUser.uid, 'expenses'), expenseId);
      await setDoc(expenseRef, { ...newExpense, businessId: googleUser.uid });
    }
    setExpenses([...expenses, newExpense as Expense]);
  };

  const updateExpense = async (id: string, updates: Partial<Expense>) => {
    if (googleUser) {
      await updateDoc(doc(firebase.db, 'businesses', googleUser.uid, 'expenses', id), updates);
    }
    setExpenses(expenses.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteExpense = async (id: string) => {
    if (googleUser) {
      await deleteDoc(doc(firebase.db, 'businesses', googleUser.uid, 'expenses', id));
    }
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const addBooking = async (b: Omit<Booking, 'id' | 'shopId'>) => {
    const bookingId = Math.random().toString(36).substr(2, 9);
    const newBooking = { ...b, id: bookingId, shopId: currentShopId };
    
    if (googleUser) {
      const bookingRef = doc(collection(firebase.db, 'businesses', googleUser.uid, 'bookings'), bookingId);
      await setDoc(bookingRef, { ...newBooking, businessId: googleUser.uid });
    }
    setBookings([...bookings, newBooking as Booking]);
  };

  const updateBooking = async (id: string, updates: Partial<Booking>) => {
    if (googleUser) {
      await updateDoc(doc(firebase.db, 'businesses', googleUser.uid, 'bookings', id), updates);
    }
    setBookings(bookings.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const deleteBooking = async (id: string) => {
    if (googleUser) {
      await deleteDoc(doc(firebase.db, 'businesses', googleUser.uid, 'bookings', id));
    }
    setBookings(bookings.filter(b => b.id !== id));
  };

  return (
    <AppContext.Provider value={{
      theme, toggleTheme,
      profile, setProfile,
      currentUser, setCurrentUser,
      user: currentUser, signIn, signOut, lockApp, isOfflineMode, setIsOfflineMode, isAdmin, isSyncing, syncData,
      products, setProducts,
      orders, setOrders,
      sales, setSales,
      expenses, setExpenses,
      bookings, setBookings,
      investmentGoal, updateInvestmentGoal,
      activeTab, setActiveTab,
      categories, addCategory, deleteCategory,
      addProduct, updateProduct, deleteProduct,
      addOrder, addSale, updateSale,
      addExpense, updateExpense, deleteExpense,
      addBooking, updateBooking, deleteBooking,
      employees, addEmployee, updateEmployee, deleteEmployee,
      roles, addRole, updateRole, deleteRole,
      shops, currentShopId, setShops, setCurrentShopId, addShop, updateShop, deleteShop, currentShop,
      securitySettings, setSecuritySettings,
      isAuthenticated: isAuthenticatedState, setIsAuthenticated: setIsAuthenticatedState, googleUser, isAuthReady,
      resetApp, adminSignIn, signInWithCredentials, setAdminPassword, setAdminProtectionEnabled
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
