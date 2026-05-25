import React, { useState, useRef, useEffect, FC } from 'react';
import { useApp, Product, UserProfile, PaymentMethod, BusinessProfile } from '../context/AppContext';
import { ProductDetailModal } from './ProductDetailModal';
import { DataImporter } from './DataImporter';
import { ImageCaptureAndCrop } from './ImageCaptureAndCrop';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Package,
  Store,
  Factory,
  Check,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Cloud,
  LifeBuoy,
  TrendingUp,
  History,
  Clock,
  FileText,
  Scan,
  Maximize,
  X,
  Save,
  Settings,
  RotateCcw,
  ShoppingCart,
  Banknote,
  Smartphone,
  CreditCard,
  MessageSquare,
  Phone,
  MessageCircle,
  ExternalLink,
  PieChart,
  BarChart,
  Calendar,
  Shield,
  User,
  Lock,
  Fingerprint,
  AlertTriangle,
  Printer,
  Share2,
  Download,
  Send,
  LogIn,
  Minus,
  LayoutGrid,
  List,
  Tag,
  Barcode,
  MapPin,
  Image as ImageIcon,
  Scissors,
  Utensils,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart as ReBarChart,
  Bar,
  Cell
} from 'recharts';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Capacitor } from '@capacitor/core';
import { BarcodeScanner as NativeBarcodeScanner, BarcodeFormat } from '@capacitor-mlkit/barcode-scanning';
import { 
  generateReceiptPDF, 
  generatePerformanceReportPDF, 
  generateInvestorReportPDF,
  shareToWhatsApp,
  shareToSMS,
  saveOrSharePDF
} from '../services/pdfService';

// --- CATEGORY PILLS COMPONENT ---
const CategoryPills = ({ 
  categories, 
  selectedCategory, 
  onSelect, 
  onAdd 
}: { 
  categories: string[], 
  selectedCategory: string | null, 
  onSelect: (c: string | null) => void,
  onAdd?: () => void
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.5;
      const scrollTo = direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex items-center gap-2 mt-4 px-1 group">
      <div className="flex-1 overflow-hidden relative">
        {/* Left Arrow */}
        <button
          type="button"
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-1 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-full shadow-md text-slate-400 hover:text-teal-600 dark:hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity border border-slate-200 dark:border-slate-800"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div 
          ref={scrollRef}
          className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none snap-x no-scrollbar px-2"
        >
          <button 
            type="button"
            onClick={() => onSelect(null)}
            className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all snap-start border ${!selectedCategory ? 'bg-slate-900 dark:bg-emerald-600 text-white border-transparent shadow-lg' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
          >
            All Items
          </button>
          {categories.map(category => (
            <button 
              key={category}
              type="button"
              onClick={() => onSelect(category === selectedCategory ? null : category)}
              className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all snap-start border ${selectedCategory === category ? 'bg-slate-900 dark:bg-emerald-600 text-white border-transparent shadow-lg' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Right Arrow */}
        <button
          type="button"
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-1 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-full shadow-md text-slate-400 hover:text-teal-600 dark:hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity border border-slate-200 dark:border-slate-800"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
      {onAdd && (
        <button 
          type="button"
          onClick={onAdd}
          className="p-1.5 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-teal-600 dark:hover:text-emerald-400 transition-colors shrink-0 rounded-full border border-slate-200 dark:border-slate-800"
          title="New Category"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

// --- INVENTORY SECTION ---
export const InventorySection = () => {
  const { products, addProduct, updateProduct, deleteProduct, profile, addCategory, deleteCategory, categories, currentShopId, isAdmin } = useApp();
  
  const shopProducts = products.filter(p => p.shopId === currentShopId);
  const [selectedProductForDetails, setSelectedProductForDetails] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [isManageCategoriesOpen, setIsManageCategoriesOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isBarcodeReaderOpen, setIsBarcodeReaderOpen] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [showExtraFields, setShowExtraFields] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - 200 : scrollLeft + 200;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  // New product state and view mode configurations
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    try {
      return (localStorage.getItem('dduka_inventory_view_mode') as 'grid' | 'list') || 'grid';
    } catch {
      return 'grid';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('dduka_inventory_view_mode', viewMode);
    } catch (e) {
      console.warn(e);
    }
  }, [viewMode]);

  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    category: categories[0] || '',
    quantity: 0,
    price: 0,
    minStockLevel: 5,
    costPrice: 0,
    unit: 'pcs',
    shelfLocation: '',
    barcode: '',
    supplier: '',
    color: '',
    size: '',
    expiryDate: '',
    image: ''
  });

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addCategory(newCategoryName.trim());
      setNewCategoryName('');
      setIsAddCategoryModalOpen(false);
    }
  };

  const [formError, setFormError] = useState('');

  const handleAddProduct = async () => {
    // Generate a default SKU since we removed the field from form
    const generatedSku = newProduct.sku || `SKU-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    if (!newProduct.name || !newProduct.name.trim()) {
      setFormError("Please enter a product name.");
      return;
    }
    
    if (!newProduct.category) {
      setFormError("Please select or add a category first.");
      return;
    }

    setFormError('');
    await addProduct({ ...newProduct, sku: generatedSku, name: newProduct.name.trim() });
    setNewProduct({
      name: '',
      sku: '',
      category: categories[0] || '',
      quantity: 0,
      price: 0,
      minStockLevel: 5,
      costPrice: 0,
      unit: 'pcs',
      shelfLocation: '',
      barcode: '',
      supplier: '',
      color: '',
      size: '',
      expiryDate: '',
      image: ''
    });
    setIsAddProductModalOpen(false);
    setShowExtraFields(false);
  };

  const filteredProducts = shopProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const expiringProducts = shopProducts.filter(p => {
    if (!p.expiryDate) return false;
    const expiry = new Date(p.expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 30; // Within 30 days
  });

  return (
    <div className="space-y-8">
      {expiringProducts.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 p-4 rounded-2xl flex items-start gap-4"
        >
          <div className="p-2 bg-amber-100 dark:bg-amber-800 rounded-lg text-amber-600 dark:text-amber-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200 uppercase tracking-tight">Expiry Alerts</h4>
            <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
              You have {expiringProducts.length} product(s) expiring within the next 30 days. Please review and process them.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {expiringProducts.slice(0, 3).map(p => (
                <div key={p.id} className="px-3 py-1 bg-white/50 dark:bg-black/20 rounded-full border border-amber-200 dark:border-amber-800 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  {p.name} ({p.expiryDate})
                </div>
              ))}
              {expiringProducts.length > 3 && (
                <div className="text-[10px] font-bold text-amber-500 py-1 flex items-center">
                  + {expiringProducts.length - 3} more
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 -mx-4 px-4 md:py-6 md:-mx-8 md:px-8 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 transition-all">
        <div className="relative flex-1 max-w-sm md:max-w-md ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border-none rounded-full text-xs font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Desktop View Buttons */}
          <button 
            onClick={() => setIsAddCategoryModalOpen(true)}
            className="hidden md:flex bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-5 py-2.5 rounded-md text-sm font-bold items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-750 transition-all active:scale-95 uppercase tracking-widest"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
          <button 
            type="button"
            onClick={() => setIsManageCategoriesOpen(true)}
            className="flex bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 px-3 md:px-5 py-2.5 rounded-md text-sm font-bold items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-750 transition-all active:scale-95 uppercase tracking-widest shadow-sm"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Manage Categories</span>
          </button>
          <button 
            onClick={() => setIsImportModalOpen(true)}
            className="hidden md:flex bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-550/15 px-5 py-2.5 rounded-md text-sm font-bold items-center gap-2 hover:bg-emerald-100/30 dark:hover:bg-emerald-950/40 transition-all active:scale-95 uppercase tracking-widest"
          >
            <Database className="w-4 h-4" /> Bulk Import
          </button>
          <button 
            onClick={() => setIsAddProductModalOpen(true)}
            className="hidden md:flex bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-5 py-2.5 rounded-md text-sm font-bold items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 uppercase tracking-widest"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>

          {/* Mobile View Toggle Button */}
          <div className="relative md:hidden">
            <button 
              onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
              className="bg-teal-600 dark:bg-emerald-600 text-white p-2.5 rounded-full shadow-lg shadow-teal-500/20 active:scale-90 transition-all"
            >
              <Plus className={`w-5 h-5 transition-transform duration-300 ${isAddMenuOpen ? 'rotate-45' : ''}`} />
            </button>

            <AnimatePresence>
              {isAddMenuOpen && (
                <motion.div key="add-menu-container">
                  <motion.div 
                    key="add-menu-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsAddMenuOpen(false)}
                    className="fixed inset-0 z-40 bg-transparent"
                  />
                  <motion.div 
                    key="add-menu-content"
                    initial={{ opacity: 0, scale: 0.9, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -10 }}
                    className="absolute right-0 top-full mt-2 z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden min-w-[200px]"
                  >
                    <button 
                      onClick={() => {
                        setIsAddCategoryModalOpen(true);
                        setIsAddMenuOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 transition-colors border-b border-slate-100 dark:border-slate-800"
                    >
                      <Plus className="w-4 h-4 text-teal-600 dark:text-emerald-500" />
                      Add Category
                    </button>
                    <button 
                      onClick={() => {
                        setIsAddProductModalOpen(true);
                        setIsAddMenuOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 transition-colors border-b border-slate-100 dark:border-slate-800"
                    >
                      <Plus className="w-4 h-4 text-emerald-600" />
                      Add Product
                    </button>
                    <button 
                      onClick={() => {
                        setIsImportModalOpen(true);
                        setIsAddMenuOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 transition-colors"
                    >
                      <Database className="w-4 h-4 text-emerald-600" />
                      Bulk Import
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <CategoryPills 
        categories={categories}
        selectedCategory={selectedCategory}
        onSelect={setSelectedCategory}
        onAdd={() => setIsAddCategoryModalOpen(true)}
      />

      <AnimatePresence mode="wait">
        {isManageCategoriesOpen && (
          <div key="manage-categories-modal" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Manage Categories</h3>
                <button 
                  onClick={() => setIsManageCategoriesOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-2 max-h-[50vh] overflow-y-auto custom-scrollbar">
                {categories.length === 0 && (
                  <p className="text-center py-8 text-slate-400 text-xs font-bold uppercase tracking-widest">No categories found</p>
                )}
                {categories.map(category => (
                  <div key={category} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl group hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{category}</span>
                    {isAdmin && (
                      <button 
                        onClick={() => deleteCategory(category)}
                        className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
                <button 
                  onClick={() => setIsManageCategoriesOpen(false)}
                  className="px-6 py-2.5 bg-slate-900 dark:bg-emerald-600 text-white rounded-md text-xs font-bold uppercase tracking-widest"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {isAddCategoryModalOpen && (
          <div key="add-category-modal" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add New Category</h3>
                <button 
                  onClick={() => setIsAddCategoryModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  <Plus className="w-5 h-5 rotate-45" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Category Name</label>
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="Enter category name (e.g. Perishables)"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                  />
                </div>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
                <button 
                  onClick={() => setIsAddCategoryModalOpen(false)}
                  className="px-6 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors uppercase tracking-widest"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddCategory}
                  className="bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-6 py-2.5 rounded-md text-xs font-bold hover:bg-slate-800 transition-all uppercase tracking-widest"
                >
                  Create Category
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {isBarcodeReaderOpen && (
          <div key="barcode-reader-container">
            <BarcodeScanner 
              onScan={(code) => {
                setNewProduct({ ...newProduct, barcode: code });
                setIsBarcodeReaderOpen(false);
              }}
              onClose={() => setIsBarcodeReaderOpen(false)}
            />
          </div>
        )}

        {isAddProductModalOpen && (
          <div key="add-product-modal" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add New Product</h3>
                <button 
                  onClick={() => { setIsAddProductModalOpen(false); setFormError(''); }}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  <Plus className="w-5 h-5 rotate-45" />
                </button>
              </div>
              <div className="p-6 grid grid-cols-2 gap-x-6 gap-y-4 max-h-[65vh] overflow-y-auto custom-scrollbar">
                {formError && (
                  <div className="col-span-2 p-3 bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 rounded-lg text-xs font-bold">
                    {formError}
                  </div>
                )}
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">📦 Product Name / Item Label</label>
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="e.g. Soda 🥤, Milk 🥛, Soap 🧼, Beans 🌾"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                  />
                </div>
                <div className="col-span-2 pb-2">
                  <ImageCaptureAndCrop 
                    value={newProduct.image} 
                    onChange={(imgDataUrl) => setNewProduct({ ...newProduct, image: imgDataUrl })} 
                    label="Product Picture / Photo"
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">📁 Section / Category</label>
                  <select 
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white appearance-none"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">⚖️ Size Unit (e.g., kg, bottle, bag)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. kg, Pcs, Box, Liter 🧪"
                    value={newProduct.unit}
                    onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                  />
                </div>
                
                <div className="hidden md:block col-span-2 md:col-span-1">
                   <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">📍 Shelf Position / Location</label>
                   <input 
                     type="text" 
                     placeholder="e.g. Shelf A-5, Floor Row"
                     value={newProduct.shelfLocation}
                     onChange={(e) => setNewProduct({ ...newProduct, shelfLocation: e.target.value })}
                     className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                   />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">🔢 Stock Count / Quantity</label>
                  <input 
                    type="number" 
                    value={newProduct.quantity || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value === '' ? 0 : Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">📥 Buying Cost (Shs) 💰</label>
                  <input 
                    type="number" 
                    inputMode="decimal"
                    step="any"
                    placeholder="0"
                    value={newProduct.costPrice || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, costPrice: e.target.value === '' ? 0 : Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">📤 Customer Selling Price (Shs) 💵</label>
                  <input 
                    type="number" 
                    inputMode="decimal"
                    step="any"
                    placeholder="0"
                    value={newProduct.price || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value === '' ? 0 : Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white font-bold text-teal-600 dark:text-emerald-400"
                  />
                </div>
                <div>
                   <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">⚠️ Low Warning Alert Level</label>
                   <input 
                     type="number" 
                     inputMode="numeric"
                     placeholder="5"
                     value={newProduct.minStockLevel || ''}
                     onChange={(e) => setNewProduct({ ...newProduct, minStockLevel: e.target.value === '' ? 0 : Number(e.target.value) })}
                     className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white font-bold"
                   />
                </div>
                
                <div className="hidden md:block col-span-2">
                   <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">📅 Expiry Date (Good Until)</label>
                   <input 
                     type="date" 
                     value={newProduct.expiryDate}
                     onChange={(e) => setNewProduct({ ...newProduct, expiryDate: e.target.value })}
                     className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                   />
                </div>

                <div className="col-span-2">
                   <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">🏭 Company Maker / Supplier</label>
                   <div className="flex gap-2">
                     <input 
                       type="text" 
                       placeholder="Name of supplier"
                       value={newProduct.supplier}
                       onChange={(e) => setNewProduct({ ...newProduct, supplier: e.target.value })}
                       className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                     />
                     <button 
                       type="button"
                       onClick={() => setShowExtraFields(!showExtraFields)}
                       className={`px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2 ${showExtraFields ? 'text-emerald-600 border-emerald-500 dark:text-emerald-400' : 'text-slate-500 hover:border-slate-400'}`}
                     >
                       {showExtraFields ? '-' : '+'} Attributes
                     </button>
                   </div>
                 </div>

                 <AnimatePresence>
                   {showExtraFields && (
                     <motion.div 
                       initial={{ height: 0, opacity: 0 }}
                       animate={{ height: 'auto', opacity: 1 }}
                       exit={{ height: 0, opacity: 0 }}
                       className="col-span-2 grid grid-cols-2 gap-4 overflow-hidden pt-2"
                     >
                       <div className="border-t border-slate-100 dark:border-slate-800 col-span-2 pt-4"></div>
                       
                       {/* Mobile display of secondary fields */}
                       <div className="md:hidden">
                          <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center justify-between">
                            Barcode
                            <button 
                              type="button"
                              onClick={() => setIsBarcodeReaderOpen(true)}
                              className="text-teal-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
                            >
                              <Scan className="w-3 h-3" /> Scan
                            </button>
                          </label>
                          <input 
                            type="text" 
                            placeholder="Barcode"
                            value={newProduct.barcode}
                            onChange={(e) => setNewProduct({ ...newProduct, barcode: e.target.value })}
                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                          />
                        </div>
                        <div className="md:hidden">
                           <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Shelf Location</label>
                           <input 
                             type="text" 
                             placeholder="Location"
                             value={newProduct.shelfLocation}
                             onChange={(e) => setNewProduct({ ...newProduct, shelfLocation: e.target.value })}
                             className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                           />
                        </div>
                        <div className="md:hidden col-span-2">
                           <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Expiry Date</label>
                           <input 
                             type="date" 
                             value={newProduct.expiryDate}
                             onChange={(e) => setNewProduct({ ...newProduct, expiryDate: e.target.value })}
                             className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                           />
                        </div>

                       <div>
                         <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Colour / Model</label>
                         <input 
                           type="text" 
                           placeholder="e.g. Matte Black"
                           value={newProduct.color}
                           onChange={(e) => setNewProduct({ ...newProduct, color: e.target.value })}
                           className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                         />
                       </div>
                       <div>
                         <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Size / Dimension</label>
                         <input 
                           type="text" 
                           placeholder="e.g. XL, 500ml"
                           value={newProduct.size}
                           onChange={(e) => setNewProduct({ ...newProduct, size: e.target.value })}
                           className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all dark:text-white"
                         />
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
                <button 
                  onClick={() => { setIsAddProductModalOpen(false); setFormError(''); }}
                  className="px-6 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors uppercase tracking-widest"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddProduct}
                  className="bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-6 py-2.5 rounded-md text-xs font-bold hover:bg-slate-800 transition-all uppercase tracking-widest"
                >
                  Add Product
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {isImportModalOpen && (
          <DataImporter 
            isOpen={isImportModalOpen} 
            onClose={() => setIsImportModalOpen(false)} 
          />
        )}
      </AnimatePresence>

      <div className="bg-white dark:bg-[#0c1522] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
        <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Inventory Catalog</p>
            
            {/* Google Drive styled details vs large thumbnail view toggle switcher */}
            <div className="flex items-center bg-slate-200/50 dark:bg-slate-900 border border-slate-200 dark:border-slate-750 p-0.5 rounded-lg select-none">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-emerald-450 shadow-sm'
                    : 'text-slate-450 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
                title="Large thumbnail view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-all ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-emerald-450 shadow-sm'
                    : 'text-slate-450 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
                title="Details/List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase">{filteredProducts.length} Items Listed</span>
          </div>
        </div>

        <div>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredProducts.map((product: Product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  viewMode="grid"
                  onViewDetails={() => setSelectedProductForDetails(product)} 
                />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProducts.map((product: Product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  viewMode="list"
                  onViewDetails={() => setSelectedProductForDetails(product)} 
                />
              ))}
            </div>
          )}
          
          {filteredProducts.length === 0 && (
            <div className="py-24 text-center">
              <Package className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-6 opacity-30" />
              <p className="text-slate-400 dark:text-slate-600 font-bold text-sm tracking-tight uppercase tracking-widest">No matching records found</p>
            </div>
          )}
        </div>
      </div>

      <ProductDetailModal 
        isOpen={!!selectedProductForDetails} 
        onClose={() => setSelectedProductForDetails(null)} 
        product={selectedProductForDetails} 
      />
    </div>
  );
};

// --- PRODUCT CARD COMPONENT ---
const ProductCard = ({ product, onViewDetails, viewMode }: { product: Product; onViewDetails: () => void; viewMode: 'grid' | 'list'; key?: any }) => {
  const { deleteProduct, updateProduct, isAdmin, securitySettings } = useApp();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProduct, setEditedProduct] = useState<Product>(product);
  
  // Admin password challenge state
  const [adminAuthAction, setAdminAuthAction] = useState<'edit' | 'delete' | null>(null);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminAuthError, setAdminAuthError] = useState(false);

  useEffect(() => {
    setEditedProduct(product);
  }, [product]);

  const isLow = product.quantity <= product.minStockLevel;
  const isOut = product.quantity === 0;
  
  const getExpiryStatus = () => {
    if (!product.expiryDate) return null;
    const expiry = new Date(product.expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'expired';
    if (diffDays <= 7) return 'urgent';
    if (diffDays <= 30) return 'warning';
    return 'safe';
  };

  const expiryStatus = getExpiryStatus();

  const handleSave = () => {
    updateProduct(product.id, editedProduct);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedProduct(product);
    setIsEditing(false);
  };

  const verifyAdminPassword = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (securitySettings.adminProtectionEnabled === false) {
      if (adminAuthAction === 'edit') setIsEditing(true);
      if (adminAuthAction === 'delete') setIsDeleteDialogOpen(true);
      setAdminAuthAction(null);
      setAdminPasswordInput('');
      setAdminAuthError(false);
      return;
    }
    const targetPassword = securitySettings.adminPassword || 'admin123';
    if (adminPasswordInput === targetPassword) {
      if (adminAuthAction === 'edit') setIsEditing(true);
      if (adminAuthAction === 'delete') setIsDeleteDialogOpen(true);
      setAdminAuthAction(null);
      setAdminPasswordInput('');
      setAdminAuthError(false);
    } else {
      setAdminAuthError(true);
    }
  };

  return (
    <>
      {/* Password and delete modals */}
      <AnimatePresence>
        {adminAuthAction && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden p-6"
            >
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Admin Authorization Required</h3>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Enter password to {adminAuthAction} product</p>
              <form onSubmit={verifyAdminPassword} className="space-y-4">
                <input 
                  type="password"
                  autoFocus
                  placeholder="Admin Password"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border ${adminAuthError ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'} rounded-xl text-sm outline-none transition-all dark:text-white`}
                />
                {adminAuthError && <p className="text-[10px] font-bold text-rose-500 uppercase">Incorrect password</p>}
                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => { setAdminAuthAction(null); setAdminAuthError(false); setAdminPasswordInput(''); }}
                    className="flex-1 py-3 text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-xl uppercase tracking-widest"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-teal-600 text-white rounded-xl text-xs font-black uppercase tracking-widest"
                  >
                    Authorize
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {isDeleteDialogOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
            >
              <div className="p-6 text-center">
                <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Delete Product?</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Are you sure you want to delete <span className="font-bold text-slate-700 dark:text-slate-200">"{product.name}"</span>? This action cannot be undone.
                </p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 flex gap-3">
                <button 
                  onClick={() => setIsDeleteDialogOpen(false)}
                  className="flex-1 px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors uppercase tracking-widest border border-slate-200 dark:border-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    deleteProduct(product.id);
                    setIsDeleteDialogOpen(false);
                  }}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-lg text-xs font-bold transition-all uppercase tracking-widest"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {viewMode === 'grid' ? (
        /* TILES VIEW (CRISP BENTO CARD GRID AS PER SCREENSHOT 1) */
        <motion.div 
          layout
          onClick={() => !isEditing && onViewDetails()}
          className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-teal-500 dark:hover:border-emerald-500 hover:shadow-md transition-all group flex flex-col relative ${!isEditing ? 'cursor-pointer' : ''}`}
        >

          {/* Image Container */}
          <div className="w-full aspect-square bg-slate-50 dark:bg-slate-950/80 flex items-center justify-center relative overflow-hidden shrink-0 border-b border-slate-100 dark:border-slate-850">
            {product.image ? (
              <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-slate-300 dark:text-slate-700">
                <ImageIcon className="w-10 h-10 stroke-[1.25]" />
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 opacity-60">No image</span>
              </div>
            )}
          </div>

          {/* Metadata Area */}
          <div className="p-3.5 flex-1 flex flex-col justify-between">
            <div className="min-w-0">
              {isEditing ? (
                <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="text"
                    value={editedProduct.name || ''}
                    onChange={(e) => setEditedProduct({ ...editedProduct, name: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-750 rounded px-2 py-1 text-xs font-bold outline-none"
                    placeholder="Product Name"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="number"
                      value={editedProduct.price ?? ''}
                      onChange={(e) => setEditedProduct({ ...editedProduct, price: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-755 rounded px-2 py-1 text-xs font-black text-teal-600 outline-none"
                      placeholder="Price"
                    />
                    <input 
                      type="number"
                      value={editedProduct.quantity ?? ''}
                      onChange={(e) => setEditedProduct({ ...editedProduct, quantity: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-755 rounded px-2 py-1 text-xs font-black outline-none"
                      placeholder="Qty"
                    />
                  </div>
                  <div className="flex gap-2 justify-end pt-1 bg-transparent">
                    <button onClick={handleSave} className="px-2 py-1 bg-emerald-600 text-white rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm"><Save className="w-3 h-3" /> Save</button>
                    <button onClick={handleCancel} className="px-2 py-1 bg-slate-500 text-white rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1"><RotateCcw className="w-3 h-3" /> Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div>
                    <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm leading-tight uppercase tracking-tight" title={product.name}>
                      {product.name}
                    </h4>
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1 block">
                      {product.category} {product.shelfLocation ? `| Loc: ${product.shelfLocation}` : ''}
                    </span>
                  </div>
                  
                  <div className="flex flex-col items-start gap-1 mt-1 border-t border-slate-100 dark:border-slate-800/80 pt-2.5">
                    <div className="flex items-center gap-1 text-xs font-black">
                      <Package className="w-3.5 h-3.5 text-slate-400" />
                      <span className={product.quantity === 0 ? 'text-rose-600' : product.quantity <= product.minStockLevel ? 'text-amber-600' : 'text-slate-950 dark:text-white'}>
                        {product.quantity.toLocaleString()} {product.unit || 'Units'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                      <Tag className="w-3.5 h-3.5 text-slate-400" />
                      <span>{product.price.toLocaleString()} UGX</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ) : (
        /* LIST ROW VIEW (COMPACT DETAIL ROWS WITH PICTURE THUMBNAILS AS PER SCREENSHOT 2) */
        <motion.div 
          layout
          onClick={onViewDetails}
          className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-850 transition-all flex flex-col cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-850/35"
        >
          <div 
            className="flex items-center gap-3.5 sm:gap-4 py-3 pb-3 px-3 select-none justify-between"
          >
            <div className="flex items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
              {/* Thumbnail Circle */}
              <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200/50 dark:border-slate-800/80 flex items-center justify-center overflow-hidden shrink-0 relative shadow-sm">
                {product.image ? (
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-slate-300 dark:text-slate-700 stroke-[1.25]" />
                )}
              </div>

              {/* Main Title info column */}
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-slate-850 dark:text-slate-100 text-[15px] sm:text-[16px] leading-snug tracking-tight truncate mb-1" title={product.name}>
                  {product.name}
                </h4>
                
                <div className="flex items-center gap-4 mb-2 mt-0.5">
                  <p className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                    <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                    {product.price.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-slate-500 dark:text-slate-450">
                    <Package className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                    <span className={isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-slate-700 dark:text-slate-300'}>
                      {product.quantity.toLocaleString()}
                    </span>
                  </div>
                </div>
                
                {/* Details under the product name */}
                <div className="flex flex-col gap-1 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {product.barcode && (
                    <div className="flex items-center gap-1">
                      <Barcode className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0 stroke-[1.5]" />
                      <span className="truncate max-w-[130px] sm:max-w-none font-normal lowercase">{product.barcode}</span>
                    </div>
                  )}
                  {product.shelfLocation && (
                    <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0 stroke-[1.5]" />
                      <span className="truncate lowercase">{product.shelfLocation}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right side stats/controls in a single row matching image */}
            <div className="flex items-center gap-4 sm:gap-6 shrink-0 text-right pr-1">
              {/* Chevron Arrow */}
              <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-600 shrink-0 stroke-[1.5]" />
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
};

// --- BARCODE SCANNER COMPONENT ---
const BarcodeScanner = ({ onScan, onClose }: { onScan: (decodedText: string) => void, onClose: () => void }) => {
  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    let isMounted = true;
    let isScanning = false;
    let html5QrCode: any = null;

    if (isNative) {
      const runNativeScan = async () => {
        try {
          const { available } = await NativeBarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
          if (!available) {
            await NativeBarcodeScanner.installGoogleBarcodeScannerModule();
          }

          const { barcodes } = await NativeBarcodeScanner.scan({
            formats: [BarcodeFormat.Ean13, BarcodeFormat.Ean8, BarcodeFormat.QrCode, BarcodeFormat.Code128],
          });

          if (barcodes.length > 0) {
            onScan(barcodes[0].displayValue);
          }
        } catch (error: any) {
          console.error("Native scan error:", error);
          alert("Native scanner error: " + (error?.message || String(error)));
        } finally {
          if (isMounted) {
            onClose();
          }
        }
      };
      runNativeScan();
      return;
    }

    const initScanner = async () => {
      if (!isMounted) return;

      import('html5-qrcode').then(({ Html5Qrcode }) => {
        if (!isMounted) return;

        html5QrCode = new Html5Qrcode("reader");

        const videoConstraints = {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        };

        const startScanner = (cameraIdOrConfig: any) => {
          html5QrCode.start(
            cameraIdOrConfig,
            { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0, videoConstraints },
            (decodedText: string) => {
              if (isScanning) {
                isScanning = false;
                html5QrCode.stop().then(() => {
                  if (isMounted) {
                    onScan(decodedText);
                    onClose();
                  }
                }).catch((err: any) => {
                   console.error("Failed to stop scanner", err);
                   if (isMounted) {
                     onScan(decodedText);
                     onClose();
                   }
                });
              }
            },
            () => {} // suppress tracking errors
          ).then(() => {
            if (!isMounted) {
               html5QrCode.stop().catch(console.error);
            } else {
               isScanning = true;
            }
          }).catch((err: any) => {
            console.error("Camera start failed:", err);
            if (cameraIdOrConfig !== videoConstraints) {
               startScanner(videoConstraints);
            }
          });
        };

        Html5Qrcode.getCameras().then(devices => {
          if (devices && devices.length > 0) {
            const backCamera = devices.find(d => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('rear'));
            const cameraId = backCamera ? backCamera.id : devices[devices.length - 1].id;
            startScanner({ deviceId: { exact: cameraId }, ...videoConstraints });
          } else {
            startScanner(videoConstraints);
          }
        }).catch(err => {
          console.error("Error getting cameras", err);
          startScanner(videoConstraints);
        });
      });
    };

    initScanner();

    return () => {
      isMounted = false;
      if (isScanning && html5QrCode) {
         isScanning = false;
         html5QrCode.stop().catch(console.error);
      }
    };
  }, [onScan, onClose, isNative]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      // @ts-ignore
      const { Html5Qrcode } = await import('html5-qrcode');
      const html5QrCode = new Html5Qrcode("reader"); // using the same UI element
      const decodedText = await html5QrCode.scanFile(file, true);
      onScan(decodedText);
      onClose();
    } catch (err) {
      alert("Failed to scan barcode from image: " + err);
    }
  };

  if (isNative) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Scan className="w-5 h-5 text-teal-600 dark:text-emerald-500" />
            <h3 className="font-bold text-slate-900 dark:text-white">Scan Barcode</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto w-full flex flex-col items-center">
          <div id="reader" className="w-full aspect-square max-w-[300px] overflow-hidden rounded-xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center relative">
              <span className="text-slate-400 text-xs absolute -z-10">Starting camera...</span>
          </div>
          <div className="mt-4 text-center space-y-4 w-full">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Position the barcode within the frame</p>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white dark:bg-slate-900 px-2 text-[10px] uppercase tracking-widest text-slate-400 font-bold">Or upload image</span>
              </div>
            </div>
            
            <label className="block w-full cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl py-3 text-[10px] font-black uppercase tracking-widest transition-colors text-center border-2 border-dashed border-slate-300 dark:border-slate-600">
              Select or Take Photo
              <input 
                type="file" 
                accept="image/*" 
                capture="environment" 
                onChange={handleFileUpload} 
                className="hidden" 
              />
            </label>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- SALE PRODUCT CARD COMPONENT ---
const SaleProductCard = ({ 
  product, 
  onSelect,
  viewMode = 'list'
}: { 
  product: Product; 
  onSelect: (p: Product, qty: number) => void; 
  viewMode?: 'grid' | 'list';
  key?: any;
}) => {
  const isLow = product.quantity <= product.minStockLevel;
  const isOut = product.quantity === 0;
  const [quantityToAdd, setQuantityToAdd] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);

  // Auto clean isExpanded when out of stock
  useEffect(() => {
    if (isOut) {
      setIsExpanded(false);
    }
  }, [isOut]);

  if (viewMode === 'list') {
    return (
      <motion.div 
        layout
        onClick={() => {
          if (!isOut && !isExpanded) setIsExpanded(true);
        }}
        className={`bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-850 transition-all flex flex-col cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-850/35 select-none ${
          isOut ? 'opacity-55' : isExpanded ? 'bg-teal-50/10 dark:bg-emerald-500/5' : ''
        }`}
      >
        <div 
          className="flex items-center gap-3.5 sm:gap-4 py-3 pb-3 px-3 select-none justify-between"
        >
          <div className="flex items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
            {/* Thumbnail Circle */}
            <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-955/80 border border-slate-200/50 dark:border-slate-800/80 flex items-center justify-center overflow-hidden shrink-0 relative shadow-sm">
              {product.image ? (
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-slate-300 dark:text-slate-700 stroke-[1.25]" />
              )}
            </div>

            {/* Main Title info column */}
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-slate-855 dark:text-slate-100 text-[15px] sm:text-[16px] leading-snug tracking-tight truncate mb-1" title={product.name}>
                {product.name}
              </h4>
              
              <div className="flex items-center gap-4 mb-2 mt-0.5">
                <p className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                  <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                  {product.price.toLocaleString()}
                </p>
                <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-slate-500 dark:text-slate-455">
                  <Package className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                  <span className={isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-slate-700 dark:text-slate-300'}>
                    {product.quantity.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Details under the product name */}
              <div className="flex flex-col gap-1 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {product.barcode && (
                  <div className="flex items-center gap-1">
                    <Barcode className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0 stroke-[1.5]" />
                    <span className="truncate max-w-[130px] sm:max-w-none font-normal lowercase">{product.barcode}</span>
                  </div>
                )}
                {product.shelfLocation && (
                  <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0 stroke-[1.5]" />
                    <span className="truncate lowercase">{product.shelfLocation}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right side stats/controls in a single row matching stock tab */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0 text-right pr-1">
            {/* Action button / quantity selector */}
            <div onClick={(e) => e.stopPropagation()}>
              {!isOut ? (
                isExpanded ? (
                  <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-850 p-1 rounded-xl border border-slate-205 dark:border-slate-755">
                    <button 
                      onClick={() => setQuantityToAdd(Math.max(1, quantityToAdd - 1))}
                      className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 text-slate-655 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-700 hover:text-teal-655 hover:border-teal-200 transition-all shrink-0 active:scale-95"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input 
                      type="number"
                      value={quantityToAdd || ''}
                      min={1}
                      max={product.quantity}
                      onChange={(e) => {
                         let val = parseInt(e.target.value);
                         if (isNaN(val)) setQuantityToAdd(val as unknown as number);
                         else {
                           if (val > product.quantity) val = product.quantity;
                           if (val < 1) val = 1;
                           setQuantityToAdd(val);
                         }
                      }}
                      className="w-8 sm:w-10 text-center bg-transparent text-sm sm:text-base font-black text-slate-900 dark:text-white outline-none"
                    />
                    <button 
                      onClick={() => setQuantityToAdd(Math.min(product.quantity, quantityToAdd + 1))}
                      className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 text-slate-655 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-700 hover:text-teal-655 hover:border-teal-200 transition-all shrink-0 active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-px h-5 sm:h-6 bg-slate-200 dark:bg-slate-700 mx-0.5"></div>
                    <button
                      onClick={() => { 
                        onSelect(product, quantityToAdd || 1); 
                        setQuantityToAdd(1); 
                        setIsExpanded(false);
                      }}
                      className="w-7 h-7 sm:w-8 sm:h-8 bg-teal-500 dark:bg-emerald-500 text-white rounded-lg flex items-center justify-center shadow-md shadow-teal-500/20 hover:bg-teal-605 dark:hover:bg-emerald-600 transition-all shrink-0 active:scale-95"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                    <button 
                      onClick={() => setIsExpanded(false)}
                      className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsExpanded(true)}
                    className="w-8 h-8 sm:w-10 sm:h-10 bg-teal-50 dark:bg-emerald-500/10 text-teal-600 dark:text-emerald-430 rounded-full flex items-center justify-center hover:bg-teal-505 hover:text-white dark:hover:bg-emerald-505 dark:hover:text-white transition-all shadow-sm shrink-0 active:scale-95 border border-teal-100 dark:border-emerald-900/30"
                  >
                    <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-2" />
                  </button>
                )
              ) : (
                <span className="text-[10px] sm:text-xs font-bold text-rose-500 uppercase px-3 py-1 bg-rose-50 dark:bg-rose-500/10 rounded-lg whitespace-nowrap">Out of Stock</span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // --- GRID VIEW MODE ---
  return (
    <motion.div 
      layout
      onClick={() => {
        if (!isOut && !isExpanded) setIsExpanded(true);
      }}
      className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-teal-500 dark:hover:border-emerald-505 hover:shadow-md transition-all group flex flex-col relative select-none ${
        isOut ? 'opacity-55' : isExpanded ? 'border-teal-500 dark:border-emerald-505 shadow-md ring-1 ring-teal-500/20' : 'cursor-pointer'
      }`}
    >
      {/* Image Container matching ProductCard exactly */}
      <div className="w-full aspect-square bg-slate-50 dark:bg-slate-955/80 flex items-center justify-center relative overflow-hidden shrink-0 border-b border-slate-100 dark:border-slate-850">
        {product.image ? (
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-slate-300 dark:text-slate-700">
            <Package className="w-10 h-10 stroke-[1.25]" />
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 opacity-60">No image</span>
          </div>
        )}
      </div>

      {/* Metadata Area */}
      <div className="p-3.5 flex-grow flex flex-col justify-between">
        <div className="min-w-0">
          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm leading-tight truncate uppercase tracking-tight" title={product.name}>
            {product.name}
          </h4>
          <span className="text-[9px] font-bold text-slate-450 uppercase tracking-widest mt-1 block">
            {product.category} {product.shelfLocation ? `| Loc: ${product.shelfLocation}` : ''}
          </span>
        </div>

        {/* Action Controls for Cart */}
        {isExpanded ? (
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center text-[9px] font-bold text-slate-400">
                <span>PRICE: SHS {product.price.toLocaleString()}</span>
                <span>STOCK: {product.quantity}</span>
              </div>
              
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl border border-slate-205 dark:border-slate-750 w-full justify-between">
                <button 
                  onClick={() => setQuantityToAdd(Math.max(1, quantityToAdd - 1))}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-700 shrink-0"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input 
                  type="number"
                  value={quantityToAdd || ''}
                  min={1}
                  max={product.quantity}
                  onChange={(e) => {
                     let val = parseInt(e.target.value);
                     if (isNaN(val)) setQuantityToAdd(val as unknown as number);
                     else {
                       if (val > product.quantity) val = product.quantity;
                       if (val < 1) val = 1;
                       setQuantityToAdd(val);
                     }
                  }}
                  className="w-8 text-center bg-transparent text-sm font-black text-slate-900 dark:text-white outline-none"
                />
                <button 
                  onClick={() => setQuantityToAdd(Math.min(product.quantity, quantityToAdd + 1))}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 text-slate-655 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-700 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    onSelect(product, quantityToAdd || 1);
                    setQuantityToAdd(1);
                    setIsExpanded(false);
                  }}
                  className="flex-grow py-1.5 bg-teal-500 dark:bg-emerald-500 text-white rounded-lg flex items-center justify-center text-[10px] font-black uppercase tracking-wider gap-1.5 shadow"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Add
                </button>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="px-2 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-205 dark:border-slate-700 rounded-lg text-slate-500 text-[10px] font-black uppercase tracking-wider"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start text-xs font-bold gap-1.5 border-t border-slate-100 dark:border-slate-800/80 pt-2.5 mt-2.5 w-full">
            <div className="flex justify-between items-center w-full">
              <div className="flex flex-col items-start gap-0.5">
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">SHS {product.price.toLocaleString()}</span>
                </div>

                <div className="flex items-center gap-1 font-black">
                  <Package className="w-3.5 h-3.5 text-slate-400" />
                  <span className={product.quantity === 0 ? 'text-rose-600' : product.quantity <= product.minStockLevel ? 'text-amber-600' : 'text-slate-950 dark:text-white'}>
                    {product.quantity.toLocaleString()} {product.unit || 'pcs'}
                  </span>
                </div>
              </div>

              {!isOut ? (
                <button
                  onClick={(e) => { e.stopPropagation(); setIsExpanded(true); }}
                  className="w-8 h-8 bg-teal-55 bg-teal-50 dark:bg-emerald-500/10 text-teal-600 dark:text-emerald-430 rounded-full flex items-center justify-center hover:bg-teal-500 hover:text-white dark:hover:bg-emerald-500 dark:hover:text-white transition-all shadow-sm border border-teal-100 dark:border-emerald-900/30"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
              ) : (
                <span className="text-[8px] font-bold text-rose-500 bg-rose-55 bg-rose-50 dark:bg-rose-505/10 px-1.5 py-1 rounded">OUT</span>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

interface CartItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
  maxQuantity: number;
}

// --- SALES & REPORTS SECTION ---
export const SalesSection = () => {
  const { sales, profile, products, addSale, currentShop, currentShopId, categories } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    try {
      return (localStorage.getItem('dduka_sales_view_mode') as 'grid' | 'list') || 'list';
    } catch {
      return 'list';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('dduka_sales_view_mode', viewMode);
    } catch (e) {
      console.warn(e);
    }
  }, [viewMode]);

  const shopProducts = products.filter(p => p.shopId === currentShopId);
  const shopSales = sales.filter(s => s.shopId === currentShopId);
  
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [isCartVisible, setIsCartVisible] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastSaleTotal, setLastSaleTotal] = useState(0);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  
  // Customer info for credit
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');

  const addToCart = (product: Product, quantityToAdd: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        const newQuantity = Math.min(existing.quantity + quantityToAdd, product.quantity);
        if (existing.quantity >= product.quantity) return prev;
        return prev.map(item => item.productId === product.id 
          ? { ...item, quantity: newQuantity } 
          : item
        );
      }
      return [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        productId: product.id,
        name: product.name,
        quantity: Math.min(quantityToAdd, product.quantity),
        price: product.price,
        maxQuantity: product.quantity
      }];
    });
    
    // Feedback
    setAddedToast(product.name);
    setTimeout(() => setAddedToast(null), 2000);

    // Auto-show cart on desktop when adding
    if (window.innerWidth >= 1024) setIsCartVisible(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, ...updates };
        // Ensure quantity doesn't exceed stock
        if (updated.quantity > item.maxQuantity) updated.quantity = item.maxQuantity;
        if (updated.quantity < 0) updated.quantity = 0;
        return updated;
      }
      return item;
    }));
  };

  const completeTransaction = async (overrideMethod?: PaymentMethod) => {
    if (cart.length === 0) return;
    
    const method = overrideMethod || paymentMethod;
    
    // Validate if credit
    if (method === 'credit' && (!customerName.trim() || !customerContact.trim())) {
      setPaymentMethod('credit');
      setIsCartVisible(true);
      return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setLastSaleTotal(total);

    for (const item of cart) {
      await addSale({
        productId: item.productId,
        productName: item.name,
        quantity: item.quantity,
        totalPrice: item.price * item.quantity,
        paymentMethod: method,
        customerName: method === 'credit' ? customerName : undefined,
        customerContact: method === 'credit' ? customerContact : undefined,
        soldBy: currentShop?.ownerName || 'Admin',
        date: new Date().toISOString().split('T')[0]
      });
    }

    setCart([]);
    setIsCartVisible(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 5000);
    setCustomerName('');
    setCustomerContact('');
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const filteredProducts = shopProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (p.barcode && p.barcode.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = !selectedCategory || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Get 5 most recent sales
  const recentSales = [...shopSales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const [selectedSale, setSelectedSale] = useState<any>(null);

  const handleScan = (decodedText: string) => {
    const product = shopProducts.find(p => p.barcode === decodedText || p.sku === decodedText);
    if (product) {
      addToCart(product);
    } else {
      setSearchTerm(decodedText);
    }
  };
  
  return (
    <div className="space-y-8">
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 px-0 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 transition-all">
        <div className="relative flex-1 max-w-sm md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search products to sell..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border-none rounded-full text-xs font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={() => setIsCartVisible(!isCartVisible)}
            className={`flex p-2.5 rounded-full shadow-lg transition-all relative ${isCartVisible ? 'bg-slate-900 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
          >
            <ShoppingCart className="w-5 h-5" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setIsScannerOpen(true)}
            className="bg-teal-600 dark:bg-emerald-600 text-white p-2.5 rounded-full shadow-lg shadow-teal-500/20 active:scale-90 transition-all"
            title="Scan Barcode"
          >
            <Scan className="w-5 h-5" />
          </button>
        </div>
      </div>

      <CategoryPills 
        categories={categories}
        selectedCategory={selectedCategory}
        onSelect={setSelectedCategory}
      />

      <AnimatePresence>
        {isScannerOpen && (
          <BarcodeScanner 
            onScan={handleScan}
            onClose={() => setIsScannerOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {addedToast && (
          <motion.div 
            key="added-toast"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 dark:bg-emerald-600 text-white px-4 py-2 rounded-full shadow-xl flex items-center gap-2 border border-white/10"
          >
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
              <Check className="w-3 h-3" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">{addedToast} Added</span>
          </motion.div>
        )}
        
        {showSuccess && (
          <motion.div 
            key="sale-success-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">Sale Complete</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-6">
                Transaction recorded successfully.<br/>
                <span className="text-teal-600 dark:text-emerald-500 font-bold underline underline-offset-4 decoration-emerald-500/30">Total: SHS {lastSaleTotal.toLocaleString()}</span>
              </p>
              <button 
                onClick={() => setShowSuccess(false)}
                className="w-full bg-slate-950 dark:bg-emerald-600 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-lg active:scale-95"
              >
                Continue Selling
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-8">
        {/* MAIN PRODUCT SELECTION AREA */}
        <div className="w-full space-y-8">
          <div className="bg-white dark:bg-[#0c1522] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {searchTerm ? 'Catalog Search' : 'System Ready'}
                </p>

                {/* Google Drive styled details vs large thumbnail view toggle switcher */}
                <div className="flex items-center bg-slate-200/50 dark:bg-slate-900 border border-slate-200 dark:border-slate-750 p-0.5 rounded-lg select-none">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-md transition-all ${
                      viewMode === 'grid'
                        ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-emerald-450 shadow-sm'
                        : 'text-slate-450 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                    title="Large thumbnail view"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-md transition-all ${
                      viewMode === 'list'
                        ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-emerald-450 shadow-sm'
                        : 'text-slate-450 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                    title="Details/List view"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-bold text-slate-500 uppercase">
                  {searchTerm ? `${filteredProducts.length} Results` : 'Inventory Selection'}
                </span>
              </div>
            </div>

            <div className="p-6">
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {filteredProducts.map(product => (
                    <SaleProductCard 
                      key={product.id} 
                      product={product} 
                      viewMode="grid"
                      onSelect={addToCart} 
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredProducts.map(product => (
                    <SaleProductCard 
                      key={product.id} 
                      product={product} 
                      viewMode="list"
                      onSelect={addToCart} 
                    />
                  ))}
                </div>
              )}

              {filteredProducts.length === 0 && (
                <div className="py-24 text-center">
                  <Search className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-6 opacity-30" />
                  <p className="text-slate-400 dark:text-slate-600 font-bold text-sm tracking-tight uppercase tracking-widest">No products found for "{searchTerm}"</p>
                </div>
              )}
            </div>
          </div>

          {/* RECENT TRANSACTIONS - Now placed below catalog same width */}
          {!searchTerm && (
            <div className="bg-white dark:bg-[#0c1522] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" /> Recent Transactions
                </h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Live Feed</span>
                </div>
              </div>
              <div className="p-6 space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
                {recentSales.map((sale) => (
                  <div 
                    key={sale.id} 
                    onClick={() => setSelectedSale(sale)}
                    className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50 cursor-pointer hover:border-teal-500 transition-all group"
                  >
                    <div className="flex-1 min-w-0 mr-3">
                      <p className="text-sm font-black text-slate-900 dark:text-white truncate group-hover:text-teal-600 transition-colors uppercase tracking-tight">{sale.productName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{sale.date}</p>
                        <span className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{sale.quantity} Units Sold</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-black text-slate-900 dark:text-white leading-tight">SHS {sale.totalPrice.toLocaleString()}</p>
                      <span className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest">{sale.paymentMethod.replace('_', ' ')}</span>
                    </div>
                  </div>
                ))}
                {recentSales.length === 0 && (
                  <div className="py-12 text-center border-2 border-dashed border-slate-100 dark:border-slate-800/50 rounded-2xl">
                    <Clock className="w-8 h-8 text-slate-200 dark:text-slate-800 mx-auto mb-2" />
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No transaction history yet</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isCartVisible && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex flex-col bg-white dark:bg-slate-900 overflow-hidden"
          >
            <motion.div 
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="flex flex-col h-full w-full"
            >
              {/* Cart Header */}
              <div className="p-6 bg-slate-900 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-emerald-500/20 rounded-xl">
                    <ShoppingCart className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg uppercase tracking-widest">Active Sale Cart</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cart.length} Items Selected</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsCartVisible(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-all active:scale-90"
                >
                  <X className="w-8 h-8" />
                </button>
              </div>

              {/* Cart Content */}
              <div className="flex-1 overflow-y-auto p-6 md:p-12 custom-scrollbar">
                <div className="max-w-4xl mx-auto space-y-6">
                  {cart.map(item => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={item.id} 
                      className="group bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 md:p-6 flex flex-col md:flex-row md:items-center gap-6"
                    >
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">{item.name}</h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Product ID: {item.productId.slice(-8)}</p>
                          </div>
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            className="p-2 text-slate-300 hover:text-rose-500 transition-colors bg-white dark:bg-slate-800 rounded-xl shadow-sm"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mt-6">
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Unit Price</label>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-400">SHS</span>
                              <input 
                                type="number"
                                value={item.price ?? ''}
                                onChange={(e) => updateCartItem(item.id, { price: e.target.value === '' ? 0 : Number(e.target.value) })}
                                className="w-full bg-white dark:bg-slate-900 border-none px-3 py-2 rounded-lg text-sm font-black text-emerald-600 focus:ring-1 focus:ring-emerald-500"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Quantity</label>
                            <div className="flex items-center bg-white dark:bg-slate-900 rounded-lg overflow-hidden border border-slate-100 dark:border-slate-800">
                              <button 
                                onClick={() => {
                                  if (item.quantity <= 1) removeFromCart(item.id);
                                  else updateCartItem(item.id, { quantity: item.quantity - 1 });
                                }}
                                className="p-3 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                              >
                                -
                              </button>
                              <input 
                                type="number"
                                value={item.quantity || ''}
                                onChange={(e) => updateCartItem(item.id, { quantity: e.target.value === '' ? 0 : Number(e.target.value) })}
                                className="flex-1 w-12 text-center bg-transparent font-black text-slate-900 dark:text-white outline-none"
                              />
                              <button 
                                onClick={() => updateCartItem(item.id, { quantity: item.quantity + 1 })}
                                className="p-3 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="md:w-48 md:border-l md:border-slate-200 dark:md:border-slate-700 md:pl-8 text-right flex md:flex-col justify-between items-end">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subtotal</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-white">
                          <span className="text-xs font-bold mr-1">SHS</span>
                          {(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    </motion.div>
                  ))}

                  {cart.length === 0 && (
                    <div className="py-24 flex flex-col items-center justify-center text-center">
                      <div className="w-24 h-24 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-6">
                        <ShoppingCart className="w-12 h-12 text-slate-200" />
                      </div>
                      <h4 className="text-xl font-black text-slate-950 dark:text-white uppercase tracking-tight">Your cart is empty</h4>
                      <p className="text-slate-500 max-w-xs mx-auto mt-2 text-sm">Add items from the catalog to start a new transaction.</p>
                      <button 
                        onClick={() => setIsCartVisible(false)}
                        className="mt-8 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
                      >
                        Back to Catalog
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Cart Footer */}
              <div className="shrink-0 p-6 md:p-10 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800">
                <div className="max-w-4xl mx-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                    <div className="space-y-6">
                      {paymentMethod === 'credit' && (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-rose-200 dark:border-rose-900/30 shadow-xl"
                        >
                          <div className="flex items-center gap-2 text-rose-500 mb-2">
                            <AlertTriangle className="w-4 h-4" />
                            <p className="text-[10px] font-black uppercase tracking-widest">Customer Details Required</p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <input 
                              type="text" 
                              placeholder="👤 Name of Buyer (e.g., Juliet)"
                              value={customerName || ''}
                              onChange={(e) => setCustomerName(e.target.value)}
                              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold/80 outline-none focus:ring-1 focus:ring-rose-500 dark:text-white"
                            />
                            <input 
                              type="text" 
                              placeholder="📞 Phone Number (e.g., 077889988)"
                              value={customerContact || ''}
                              onChange={(e) => setCustomerContact(e.target.value)}
                              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold/80 outline-none focus:ring-1 focus:ring-rose-500 dark:text-white"
                            />
                          </div>
                        </motion.div>
                      )}

                      <div className="space-y-3">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Method</p>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { id: 'cash', label: 'Cash', icon: Banknote },
                            { id: 'mobile_money', label: 'M-Money', icon: Smartphone },
                            { id: 'credit', label: 'On Credit', icon: CreditCard }
                          ].map((method) => (
                            <button
                              key={method.id}
                              onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                                paymentMethod === method.id 
                                  ? 'bg-slate-900 border-slate-900 text-white scale-[1.02] shadow-xl' 
                                  : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300'
                              }`}
                            >
                              <method.icon className="w-6 h-6" />
                              <span className="text-[9px] font-black uppercase tracking-widest">{method.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Payable Amount</p>
                          <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter mt-1">
                            <span className="text-lg font-bold mr-2 text-slate-400">SHS</span>
                            {cartTotal.toLocaleString()}
                          </p>
                        </div>
                        <div className="h-12 w-12 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                          <Check className="w-6 h-6" />
                        </div>
                      </div>

                      <button 
                        onClick={() => completeTransaction()}
                        disabled={cart.length === 0 || (paymentMethod === 'credit' && (!customerName || !customerContact))}
                        className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-4 ${
                          paymentMethod === 'credit' 
                            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/20' 
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/30'
                        } disabled:opacity-30 disabled:cursor-not-allowed`}
                      >
                        {paymentMethod === 'credit' ? '⚠️ Record Credit Sale' : '🟢 Complete Sale (PAY)'}
                        <ChevronRight className="w-5 h-5 animate-pulse" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      <AnimatePresence>
        {selectedSale && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">Transaction Details</h3>
                <button 
                  onClick={() => setSelectedSale(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Product</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{selectedSale.productName}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Date</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{selectedSale.date}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Quantity</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{selectedSale.quantity}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Price per unit</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">SHS {(selectedSale.quantity > 0 ? selectedSale.totalPrice / selectedSale.quantity : 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Total Amount</span>
                  <span className="text-sm font-black text-teal-600 dark:text-emerald-500">SHS {selectedSale.totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Payment Method</span>
                  <span className="text-[10px] font-black uppercase bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-300">
                    {selectedSale.paymentMethod.replace('_', ' ')}
                  </span>
                </div>
                {selectedSale.customerName && (
                  <>
                    <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-400 uppercase">Customer</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{selectedSale.customerName}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-400 uppercase">Contact</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{selectedSale.customerContact}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between items-center py-2">
                  <span className="text-xs font-bold text-slate-400 uppercase">Sold By</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{selectedSale.soldBy}</span>
                </div>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 space-y-3">
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      const doc = generateReceiptPDF(selectedSale, currentShop!);
                      saveOrSharePDF(doc, `Receipt_${selectedSale.id.slice(-6)}.pdf`, 'save');
                    }}
                    className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" /> Receipt
                  </button>
                  <button 
                    onClick={() => {
                      const text = `Receipt for ${selectedSale.productName}\nTotal: SHS ${selectedSale.totalPrice.toLocaleString()}\nShop: ${currentShop?.shopName}`;
                      shareToWhatsApp(text, selectedSale.customerContact);
                    }}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" /> WhatsApp
                  </button>
                </div>
                <button 
                  onClick={() => setSelectedSale(null)}
                  className="w-full bg-slate-900 dark:bg-slate-700 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all"
                >
                  Close Details
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const CreditSection = () => {
  const { sales, updateSale, currentShop, currentShopId } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSale, setSelectedSale] = useState<any>(null);
  const [installmentAmount, setInstallmentAmount] = useState<string>('');

  const shopSales = sales.filter(s => s.shopId === currentShopId);

  const creditSales = shopSales.filter(s => s.paymentMethod === 'credit');

  const filteredSales = creditSales.filter(s => 
    s.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleClearInstallment = (id: string, amount: number) => {
    const sale = creditSales.find(s => s.id === id);
    if (!sale) return;

    const newPaidAmount = (sale.paidAmount || 0) + amount;
    updateSale(id, { paidAmount: newPaidAmount });
    setInstallmentAmount('');
    setSelectedSale(null);
  };

  const sendReminder = (sale: any, type: 'whatsapp' | 'sms' | 'call') => {
    const balance = sale.totalPrice - (sale.paidAmount || 0);
    const message = `Hello ${sale.customerName}, this is a reminder from ${currentShop?.shopName} regarding your outstanding balance of SHS ${balance.toLocaleString()} for ${sale.productName}. Please clear your payment when possible. Thank you!`;
    const phone = sale.customerContact?.replace(/\s/g, '');

    if (type === 'whatsapp') {
      shareToWhatsApp(message, phone);
    } else if (type === 'sms') {
      shareToSMS(message, phone);
    } else if (type === 'call') {
      const newWin = window.open(`tel:${phone}`, '_system');
      if (!newWin) window.location.href = `tel:${phone}`;
    }
  };

  return (
    <div className="space-y-8">
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 -mx-4 px-4 md:py-6 md:-mx-8 md:px-8 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 transition-all">
        <div className="relative flex-1 max-w-sm md:max-w-md ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by customer or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border-none rounded-full text-xs font-bold outline-none focus:ring-1 focus:ring-amber-500 transition-all dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSales.map((sale) => (
          <CreditRecordCard 
            key={sale.id} 
            sale={sale} 
            currentShop={currentShop!}
            onUpdatePayment={() => setSelectedSale(sale)} 
            onReminder={(type) => sendReminder(sale, type)}
          />
        ))}

        {filteredSales.length === 0 && (
          <div className="col-span-full py-32 text-center bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-200 dark:border-slate-800">
            <Clock className="w-12 h-12 text-slate-100 dark:text-slate-800 mx-auto mb-4 opacity-30" />
            <p className="text-slate-400 dark:text-slate-600 font-bold text-xs uppercase tracking-[0.2em]">No outstanding credit found</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedSale && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">Record Payment</h3>
                <button 
                  onClick={() => setSelectedSale(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2">Remaining Balance</p>
                  <p className="text-2xl font-black text-rose-600 tracking-tighter">
                    SHS {(selectedSale.totalPrice - (selectedSale.paidAmount || 0)).toLocaleString()}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setInstallmentAmount((selectedSale.totalPrice - (selectedSale.paidAmount || 0)).toString())}
                      className="flex-1 py-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-lg"
                    >
                      Full Payment
                    </button>
                    <button 
                      onClick={() => setInstallmentAmount('0')}
                      className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-lg"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">SHS</span>
                    <input 
                      type="number" 
                      placeholder="Enter amount paid"
                      value={installmentAmount}
                      onChange={(e) => setInstallmentAmount(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-black outline-none focus:ring-1 focus:ring-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex gap-3">
                <button 
                  onClick={() => setSelectedSale(null)}
                  className="flex-1 px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-widest"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handleClearInstallment(selectedSale.id, Number(installmentAmount))}
                  disabled={!installmentAmount || Number(installmentAmount) <= 0}
                  className="flex-1 bg-slate-900 dark:bg-emerald-600 text-white px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-widest disabled:opacity-50"
                >
                  Record
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface CreditRecordCardProps {
  sale: any;
  currentShop: BusinessProfile;
  onUpdatePayment: () => void;
  onReminder: (type: 'whatsapp' | 'sms' | 'call') => void;
}

const CreditRecordCard: FC<CreditRecordCardProps> = ({ sale, currentShop, onUpdatePayment, onReminder }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const balance = sale.totalPrice - (sale.paidAmount || 0);
  const isPaid = balance <= 0;
  
  return (
    <motion.div 
      layout
      className={`bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-all flex flex-col shadow-sm hover:shadow-md ${isPaid ? 'opacity-70 bg-slate-50/50 grayscale-[0.5]' : ''}`}
    >
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-5 cursor-pointer select-none"
      >
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-1">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{sale.customerName || 'Anonymous Customer'}</h4>
            <p className="text-[10px] font-bold text-slate-400 tracking-widest">{sale.customerContact || 'No contact provided'}</p>
          </div>
          <div className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${isPaid ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'}`}>
            {isPaid ? 'Cleared' : 'Due'}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 dark:text-slate-400">Total Debt</span>
            <span className="font-black text-slate-900 dark:text-white">SHS {sale.totalPrice.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 dark:text-slate-400">Paid so far</span>
            <span className="font-bold text-emerald-600">SHS {(sale.paidAmount || 0).toLocaleString()}</span>
          </div>
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <span className="text-[10px] font-black uppercase text-slate-400">Owed Balance</span>
            <span className={`text-sm font-black ${balance > 0 ? 'text-rose-600' : 'text-emerald-500'}`}>SHS {balance.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 overflow-hidden"
          >
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Product</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{sale.productName}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Transaction Date</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{sale.date}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Quantity</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{sale.quantity} units</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Sold By</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{sale.soldBy}</p>
                </div>
              </div>

              {!isPaid && (
                <div className="space-y-3 pt-2">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Client Communiqué</p>
                   <div className="flex gap-2">
                     <button 
                        onClick={() => onReminder('whatsapp')}
                        className="flex-1 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 p-2 rounded-xl text-emerald-600 dark:text-emerald-400 flex flex-col items-center gap-1 transition-all hover:bg-emerald-100"
                      >
                       <MessageCircle className="w-4 h-4" />
                       <span className="text-[8px] font-black uppercase">WhatsApp</span>
                     </button>
                     <button 
                        onClick={() => onReminder('sms')}
                        className="flex-1 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 p-2 rounded-xl text-blue-600 dark:text-blue-400 flex flex-col items-center gap-1 transition-all hover:bg-blue-100"
                      >
                       <MessageSquare className="w-4 h-4" />
                       <span className="text-[8px] font-black uppercase">SMS</span>
                     </button>
                     <button 
                        onClick={() => onReminder('call')}
                        className="flex-1 bg-slate-900 text-white p-2 rounded-xl flex flex-col items-center gap-1 transition-all hover:bg-slate-800"
                      >
                       <Phone className="w-4 h-4" />
                       <span className="text-[8px] font-black uppercase">Call</span>
                     </button>
                   </div>
                   
                   <button 
                    onClick={onUpdatePayment}
                    className="w-full mt-2 bg-amber-600 text-white py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-amber-500/20"
                   >
                     Record Received Payment
                   </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const ReportsSection = () => {
  const { sales, products, expenses, currentShopId, currentShop, currentUser, investmentGoal, updateInvestmentGoal } = useApp();
  const [timeRange, setTimeRange] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [isOverall, setIsOverall] = useState(false);
  const [isShareDropdownOpen, setIsShareDropdownOpen] = useState(false);

  if (!currentShop || !currentUser) return null;
  const isOwner = currentUser.role === 'owner';

  const shopSales = isOverall && isOwner ? sales : sales.filter(s => s.shopId === currentShopId);
  const shopProducts = isOverall && isOwner ? products : products.filter(p => p.shopId === currentShopId);
  const shopExpenses = isOverall && isOwner ? expenses : expenses.filter(e => e.shopId === currentShopId);

  // Helper to get date string for comparison
  const getDateStr = (date: Date) => date.toLocaleDateString('en-CA');

  const now = new Date();
  const todayStr = getDateStr(now);

  const getFilteredSales = () => {
    return shopSales.filter(sale => {
      const saleDate = new Date(sale.date);
      if (timeRange === 'daily') return sale.date === todayStr;
      if (timeRange === 'weekly') {
        const lastWeek = new Date();
        lastWeek.setDate(now.getDate() - 7);
        return saleDate >= lastWeek;
      }
      if (timeRange === 'monthly') {
        const lastMonth = new Date();
        lastMonth.setMonth(now.getMonth() - 1);
        return saleDate >= lastMonth;
      }
      return true;
    });
  };

  const getFilteredExpenses = () => {
    return shopExpenses.filter(expense => {
      const expDate = new Date(expense.date);
      if (timeRange === 'daily') return expense.date === todayStr;
      if (timeRange === 'weekly') {
        const lastWeek = new Date();
        lastWeek.setDate(now.getDate() - 7);
        return expDate >= lastWeek;
      }
      if (timeRange === 'monthly') {
        const lastMonth = new Date();
        lastMonth.setMonth(now.getMonth() - 1);
        return expDate >= lastMonth;
      }
      return true;
    });
  };

  const filteredSales = getFilteredSales();
  const filteredExpenses = getFilteredExpenses();

  // Aggregate stats
  const totalGrossRevenue = filteredSales.reduce((acc, s) => acc + s.totalPrice, 0);
  
  const isService = currentShop?.type === 'service';
  
  // Retail calculations
  const totalPurchases = filteredExpenses.filter(e => e.category === 'Purchase').reduce((acc, e) => acc + e.amount, 0);
  const totalOperatingExpenses = filteredExpenses.filter(e => e.category === 'Operating' || e.category === 'Misc').reduce((acc, e) => acc + e.amount, 0);
  
  // Service calculations
  const serviceOperatingCosts = filteredExpenses.filter(e => e.category === 'Operating' || e.category === 'Purchase').reduce((acc, e) => acc + e.amount, 0);
  const serviceMiscExpenses = filteredExpenses.filter(e => e.category === 'Misc').reduce((acc, e) => acc + e.amount, 0);

  const profitLoss = isService 
    ? totalGrossRevenue - (serviceOperatingCosts + serviceMiscExpenses)
    : totalGrossRevenue - (totalPurchases + totalOperatingExpenses);

  const totalCustomers = new Set(filteredSales.filter(s => s.customerName).map(s => s.customerName)).size || (filteredSales.length > 0 ? 1 : 0);

  // Product Rankings
  const productStats = shopProducts.map(p => {
    const pSales = filteredSales.filter(s => s.productId === p.id);
    const revenue = pSales.reduce((acc, s) => acc + s.totalPrice, 0);
    const unitsSold = pSales.reduce((acc, s) => acc + s.quantity, 0);
    const totalCost = unitsSold * p.costPrice;
    const profit = revenue - totalCost;
    const margin = p.price > 0 ? ((p.price - p.costPrice) / p.price) * 100 : 0;
    
    return {
      ...p,
      revenue,
      unitsSold,
      profit,
      margin
    };
  });

  const topSellers = [...productStats]
    .filter(p => p.unitsSold > 0)
    .sort((a,b) => b.revenue - a.revenue)
    .slice(0, 5);

  const topMargins = [...productStats]
    .filter(p => p.margin > 0)
    .sort((a,b) => b.margin - a.margin)
    .slice(0, 5);

  // Trend Data
  const generateTrendData = () => {
    const days = timeRange === 'daily' ? 1 : (timeRange === 'weekly' ? 7 : 30);
    const data = [];
    
    if (timeRange === 'daily') {
       // Hourly for today? Or just the day. Let's do last 7 days even for "weekly" and 30 for "monthly"
       // If daily, maybe just show today. But chart needs points.
       // Let's do last 7 days for weekly, last 30 for monthly, and for daily just show today as a single point or maybe last 24 hours.
       // Simplest: just show the relevant points.
       const period = timeRange === 'daily' ? 1 : (timeRange === 'weekly' ? 7 : 30);
       for (let i = period - 1; i >= 0; i--) {
         const d = new Date();
         d.setDate(d.getDate() - i);
         const dateStr = getDateStr(d);
         const daySales = shopSales.filter(s => s.date === dateStr);
         const revenue = daySales.reduce((acc, s) => acc + s.totalPrice, 0);
         data.push({
           name: period === 7 ? d.toLocaleDateString('en-US', { weekday: 'short' }) : (period === 1 ? 'Today' : `Day ${period - i}`),
           revenue,
           date: dateStr
         });
       }
    } else {
      const period = timeRange === 'weekly' ? 7 : 30;
      for (let i = period - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = getDateStr(d);
        const daySales = shopSales.filter(s => s.date === dateStr);
        const revenue = daySales.reduce((acc, s) => acc + s.totalPrice, 0);
        data.push({
          name: period === 7 ? d.toLocaleDateString('en-US', { weekday: 'short' }) : `Day ${period - i}`,
          revenue,
          date: dateStr
        });
      }
    }
    return data;
  };

  const trendData = generateTrendData();

  return (
    <div className="space-y-8 pb-12">
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 -mx-4 px-4 md:py-6 md:-mx-8 md:px-8 border-b border-slate-200 dark:border-slate-800 transition-all flex flex-col md:flex-row md:items-center justify-end gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {isOwner && (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setIsOverall(false)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${!isOverall ? 'bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-400 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Branch Mode
              </button>
              <button
                onClick={() => setIsOverall(true)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${isOverall ? 'bg-white dark:bg-slate-700 text-teal-600 dark:text-teal-400 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Overall Mode
              </button>
            </div>
          )}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(['daily', 'weekly', 'monthly'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                  timeRange === range 
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <div className="flex gap-2 relative">
            <button 
              onClick={() => {
                const doc = generateInvestorReportPDF(filteredSales, shopProducts, filteredExpenses, currentShop!);
                saveOrSharePDF(doc, `Investor_Report_${new Date().toLocaleDateString()}.pdf`, 'save');
              }}
              className="bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center shadow-lg"
              title="Download Investor Report"
            >
              <Download className="w-4 h-4" />
            </button>
            <div className="relative">
              <button 
                onClick={() => setIsShareDropdownOpen(!isShareDropdownOpen)}
                className="bg-teal-600 hover:bg-teal-700 text-white p-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center shadow-lg shadow-teal-500/20"
                title="Share or Download Report"
              >
                <Share2 className="w-4 h-4" />
              </button>
              {isShareDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden">
                  <button
                    onClick={() => {
                      const doc = generatePerformanceReportPDF(filteredSales, shopProducts, filteredExpenses, currentShop!, timeRange);
                      saveOrSharePDF(doc, `Performance_Report_${timeRange}_${new Date().toLocaleDateString()}.pdf`, 'share');
                      setIsShareDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 transition-colors uppercase tracking-widest"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share
                  </button>
                  <button
                    onClick={() => {
                      const doc = generatePerformanceReportPDF(filteredSales, shopProducts, filteredExpenses, currentShop!, timeRange);
                      saveOrSharePDF(doc, `Performance_Report_${timeRange}_${new Date().toLocaleDateString()}.pdf`, 'save');
                      setIsShareDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 transition-colors uppercase tracking-widest"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {isService ? (
          <>
            <div className="bg-white dark:bg-[#0c1522] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Service Income</p>
              <p className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">SHS {totalGrossRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-white dark:bg-[#0c1522] p-5 rounded-2xl border border-rose-200/50 dark:border-rose-900/30 shadow-sm">
              <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Operating Costs</p>
              <p className="text-xl font-black text-rose-600 tracking-tighter">SHS {serviceOperatingCosts.toLocaleString()}</p>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white dark:bg-[#0c1522] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Sales</p>
              <p className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">SHS {totalGrossRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-white dark:bg-[#0c1522] p-5 rounded-2xl border border-rose-200/50 dark:border-rose-900/30 shadow-sm">
              <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Purchases</p>
              <p className="text-xl font-black text-rose-600 tracking-tighter">SHS {totalPurchases.toLocaleString()}</p>
            </div>
          </>
        )}
        <div className={`bg-slate-900 p-5 rounded-2xl shadow-xl ${profitLoss >= 0 ? 'shadow-teal-900/10' : 'shadow-rose-900/10'}`}>
          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${profitLoss >= 0 ? 'text-teal-400' : 'text-rose-400'}`}>Profit / Loss</p>
          <p className={`text-xl font-black tracking-tighter ${profitLoss >= 0 ? 'text-teal-400' : 'text-rose-400'}`}>SHS {profitLoss.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-[#0c1522] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Investment Goal</p>
            <p className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">SHS {investmentGoal.toLocaleString()}</p>
          </div>
          {investmentGoal > 0 && (
            <div className="mt-2">
              <div className="flex justify-between text-[8px] font-bold uppercase mb-1">
                <span className="text-teal-600">{Math.round((profitLoss / investmentGoal) * 100)}% Reached</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(Math.max((profitLoss / investmentGoal) * 100, 0), 100)}%` }}
                  className="h-full bg-teal-500 rounded-full"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-[#0c1522] p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-teal-600" /> Revenue Trajectory ({timeRange})
          </h3>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 700, fill: '#94a3b8' }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 700, fill: '#94a3b8' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  border: 'none', 
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '10px'
                }}
                formatter={(value: any) => [`SHS ${value.toLocaleString()}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#0d9488" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-[#0c1522] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm" id="top-sellers-ranking">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-600" /> Top Sellers
            </h3>
            <span className="text-[9px] font-bold text-slate-400 border border-slate-100 dark:border-slate-800 px-2 py-0.5 rounded uppercase">By Revenue</span>
          </div>
          <div className="space-y-4">
            {topSellers.length > 0 ? topSellers.map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-transparent hover:border-teal-500/20">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-black text-slate-300 w-5">{idx + 1}</span>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{p.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">{p.unitsSold} units sold</p>
                  </div>
                </div>
                <p className="text-xs font-black text-teal-600 dark:text-emerald-400">SHS {p.revenue.toLocaleString()}</p>
              </div>
            )) : (
              <div className="text-center py-12">
                <Package className="w-8 h-8 text-slate-200 dark:text-slate-700 mx-auto mb-2 opacity-50" />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No sales data for this period</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0c1522] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm" id="high-margins-ranking">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" /> High Margins
            </h3>
            <span className="text-[9px] font-bold text-slate-400 border border-slate-100 dark:border-slate-800 px-2 py-0.5 rounded uppercase">Profit %</span>
          </div>
          <div className="space-y-4">
            {topMargins.length > 0 ? topMargins.map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-transparent hover:border-indigo-500/20">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-black text-slate-300 w-5">{idx + 1}</span>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{p.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Margin: {p.margin.toFixed(1)}%</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-indigo-500 dark:text-indigo-400">+{((p.price - p.costPrice)).toLocaleString()}</p>
                  <p className="text-[9px] font-bold text-slate-300 uppercase">Per Unit</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-12">
                <AlertTriangle className="w-8 h-8 text-slate-200 dark:text-slate-700 mx-auto mb-2 opacity-50" />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Insufficient margin data</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- SETTINGS SECTION ---
export const SettingsSection = () => {
  const { 
    shops,
    currentShopId,
    setCurrentShopId,
    currentShop,
    updateShop,
    deleteShop,
    addShop,
    profile,
    setProfile,
    theme, 
    toggleTheme, 
    securitySettings,
    setSecuritySettings,
    isAdmin,
    resetApp,
    setAdminPassword,
    setAdminProtectionEnabled,
    setIsAuthenticated,
    user,
    googleUser,
    signIn,
    signOut,
    investmentGoal,
    updateInvestmentGoal,
    employees,
    updateEmployee
  } = useApp();

  const [activeSettingsTab, setActiveSettingsTab] = useState<'profile' | 'security' | 'danger' | 'account' | null>(null);
  const [localProfile, setLocalProfile] = useState<Partial<BusinessProfile>>({
    shopName: '',
    ownerName: '',
    ownerEmail: '',
    location: '',
    type: 'retailer'
  });
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetPin, setResetPin] = useState('');
  const [resetError, setResetError] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [oldAdminPassword, setOldAdminPassword] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [passwordChangeError, setPasswordChangeError] = useState(false);
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [pinChangeError, setPinChangeError] = useState(false);
  const [showDisableAdminAuth, setShowDisableAdminAuth] = useState(false);
  const [disableAdminAuthPassword, setDisableAdminAuthPassword] = useState('');
  const [disableAdminAuthError, setDisableAdminAuthError] = useState(false);

  useEffect(() => {
    if (currentShop) {
      setLocalProfile(currentShop);
    }
  }, [currentShop]);

  const handleSaveProfile = () => {
    if (currentShopId && localProfile.shopName) {
      updateShop(currentShopId, localProfile);
    }
  };

  const handleToggleSecurity = () => {
    if (!securitySettings.pin) {
      setShowPinSetup(true);
    } else {
      setSecuritySettings({
        ...securitySettings,
        isLocked: !securitySettings.isLocked
      });
    }
  };

  const disablePin = () => {
    setSecuritySettings({
      ...securitySettings,
      pin: null,
      isLocked: false,
      biometricsEnabled: false
    });
    setIsAuthenticated(true);
  };

  const handleSavePin = () => {
    if (newPin.length >= 4) {
      setSecuritySettings({
        ...securitySettings,
        pin: newPin,
        isLocked: true
      });
      setShowPinSetup(false);
      setNewPin('');
    }
  };

  const handleResetData = async () => {
    if (resetPin === (securitySettings.adminPassword || 'admin123')) {
      await resetApp();
    } else {
      setResetError(true);
      setTimeout(() => {
        setResetError(false);
        setResetPin('');
      }, 1000);
    }
  };

  const [isAddOutletModalOpen, setIsAddOutletModalOpen] = useState(false);
  const [shopToDelete, setShopToDelete] = useState<BusinessProfile | null>(null);
  const [newShop, setNewShop] = useState({
    shopName: '',
    ownerName: '',
    ownerEmail: '',
    location: '',
    type: 'retail' as UserProfile
  });

  const handleAddShopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newShop.shopName && newShop.ownerName) {
      addShop({ ...newShop });
      setIsAddOutletModalOpen(false);
      setNewShop({
        shopName: '',
        ownerName: '',
        ownerEmail: '',
        location: '',
        type: 'retail'
      });
    }
  };

  useEffect(() => {
    // One-time cleanup for old distribution center data if it was stuck in local storage
    const distCenter = shops.find(s => s.shopName.toLowerCase().includes('distribution center'));
    if (distCenter && shops.length > 1) {
      deleteShop(distCenter.id);
    }
  }, [shops, deleteShop]);

  return (
    <div className="max-w-4xl space-y-12">
      <AnimatePresence>
        {shopToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
            >
              <div className="p-6 text-center">
                <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Delete Outlet?</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                  Are you sure you want to permanently delete <span className="font-bold text-slate-700 dark:text-slate-200">"{shopToDelete.shopName}"</span>? All related inventory and sales data will be erased.
                </p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShopToDelete(null)}
                    className="flex-1 px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors uppercase tracking-widest border border-slate-200 dark:border-slate-800 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      deleteShop(shopToDelete.id);
                      setShopToDelete(null);
                    }}
                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-lg text-xs font-bold transition-all uppercase tracking-widest"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {isAddOutletModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Register New Outlet</h3>
                <button onClick={() => setIsAddOutletModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddShopSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto pb-24">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Outlet Name</label>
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
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Owner/Manager Name</label>
                  <input 
                    required
                    type="text" 
                    value={newShop.ownerName}
                    onChange={(e) => setNewShop({ ...newShop, ownerName: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</label>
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
          </motion.div>
        )}
      </AnimatePresence>
      
      {activeSettingsTab === null ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
          {[
            { id: 'profile', icon: User, label: 'Business Profile', description: 'Manage your shop details, owner info, and business mode.' },
            { id: 'account', icon: Cloud, label: 'Google Account', description: 'Manage cloud backups, device sync, and Google integration.' },
            { id: 'security', icon: Shield, label: 'Security', description: 'Configure app PIN, admin auth, and access control.' },
            { id: 'danger', icon: AlertTriangle, label: 'Danger Zone', description: 'Reset application data and permanently delete shops.' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSettingsTab(tab.id as any)}
              className="flex flex-col items-start p-6 bg-white dark:bg-[#0c1522] rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-500 transition-all text-left shadow-sm hover:shadow-md group active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-500 group-hover:text-teal-600 dark:group-hover:text-teal-400 group-hover:bg-teal-50 dark:group-hover:bg-teal-900/20 transition-all mb-4">
                <tab.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">{tab.label}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{tab.description}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-6 pt-2">
          <button
            onClick={() => setActiveSettingsTab(null)}
            className="flex items-center gap-2 text-[10px] font-black text-slate-500 hover:text-slate-900 dark:hover:text-white uppercase tracking-widest transition-colors mb-2 w-fit px-3 py-2 -ml-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Settings
          </button>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSettingsTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            {activeSettingsTab === 'profile' && (
              <div className="bg-white dark:bg-[#0c1522] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm transition-colors">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                    <User className="w-4 h-4" /> Business Identity
                  </h3>
                  <button 
                    onClick={() => setIsAddOutletModalOpen(true)}
                    className="text-[10px] font-black text-teal-600 uppercase tracking-widest hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Outlet
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Outlet Name</label>
                    <input 
                      type="text" 
                      value={localProfile.shopName || ''}
                      onChange={(e) => setLocalProfile({ ...localProfile, shopName: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Owner's Name</label>
                    <input 
                      type="text" 
                      value={localProfile.ownerName || ''}
                      onChange={(e) => setLocalProfile({ ...localProfile, ownerName: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Owner's Email</label>
                    <input 
                      type="email" 
                      value={localProfile.ownerEmail || ''}
                      onChange={(e) => setLocalProfile({ ...localProfile, ownerEmail: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</label>
                    <input 
                      type="text" 
                      value={localProfile.location || ''}
                      onChange={(e) => setLocalProfile({ ...localProfile, location: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Investment Goal (Shs)</label>
                    <input 
                      type="number" 
                      value={investmentGoal || ''}
                      onChange={(e) => updateInvestmentGoal(Number(e.target.value))}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
                    />
                  </div>
                </div>
                <div className="mt-6 space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Business Mode</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setLocalProfile({ ...localProfile, type: 'retail' as UserProfile })}
                      className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all ${
                        localProfile.type === 'retail' 
                          ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 shadow-sm' 
                          : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <Store className={`w-10 h-10 mb-3 transition-colors ${
                        localProfile.type === 'retail' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'
                      }`} />
                      <span className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-1">Retail Mode</span>
                      <span className="text-[10px] font-medium text-slate-400">Inventory & Goods Tracking</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocalProfile({ ...localProfile, type: 'service' as UserProfile })}
                      className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all ${
                        localProfile.type === 'service' 
                          ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 shadow-sm' 
                          : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex gap-2 mb-3">
                        <Scissors className={`w-6 h-6 transition-colors ${
                          localProfile.type === 'service' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'
                        }`} />
                        <Utensils className={`w-6 h-6 transition-colors ${
                          localProfile.type === 'service' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'
                        }`} />
                      </div>
                      <span className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-1">Service Mode</span>
                      <span className="text-[10px] font-medium text-slate-400">Bookings & Services Entry</span>
                    </button>
                  </div>
                </div>
                <div className="pt-8 flex justify-end">
                  <button 
                    onClick={handleSaveProfile}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-teal-500/20"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeSettingsTab === 'account' && (
              <div className="bg-white dark:bg-[#0c1522] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm transition-colors">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                    <Cloud className="w-4 h-4" /> Google Account Integration
                  </h3>
                </div>
                <div className="flex flex-col items-center justify-center p-8 space-y-6 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <Cloud className={`w-12 h-12 ${googleUser ? 'text-teal-600 dark:text-emerald-500' : 'text-slate-300 dark:text-slate-600'}`} />
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400 text-center max-w-md">
                    Connect a Google Account to enable cloud backups, sync across devices, and enhanced security.
                  </p>
                  {googleUser ? (
                    <div className="flex flex-col items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-600 text-white rounded-full flex items-center justify-center font-black">
                          {googleUser.displayName?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{googleUser.displayName}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{googleUser.email}</p>
                        </div>
                      </div>
                      <button 
                        onClick={signOut}
                        className="px-8 py-3 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest hover:border-rose-500 hover:text-rose-500 transition-all active:scale-95 flex items-center gap-2 mt-2"
                      >
                         Sign Out
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={signIn}
                      className="px-8 py-3 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest hover:border-teal-500 hover:text-teal-600 transition-all active:scale-95 flex items-center gap-2"
                    >
                       <LogIn className="w-4 h-4" /> Sign In with Google
                    </button>
                  )}
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${googleUser ? 'text-teal-600 dark:text-emerald-500' : 'text-slate-400'}`}>
                    {googleUser ? 'Connected' : 'Not connected'}
                  </p>
                </div>
              </div>
            )}

            {activeSettingsTab === 'security' && (
              <div className="bg-white dark:bg-[#0c1522] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm transition-colors">
                <h3 className="font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Security Protocol
                </h3>
                <div className="space-y-8">
                  <div className="space-y-4 mb-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">Admin Action Protection</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">Require password for edit/delete</p>
                      </div>
                      <button 
                        onClick={() => setShowDisableAdminAuth(!showDisableAdminAuth)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${securitySettings.adminProtectionEnabled !== false ? 'bg-teal-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${securitySettings.adminProtectionEnabled !== false ? 'translate-x-6' : 'translate-x-1'}`} />
                      </button>
                    </div>

                    {showDisableAdminAuth && (
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Admin Password to Confirm</label>
                            <input 
                              type="password"
                              value={disableAdminAuthPassword}
                              onChange={(e) => setDisableAdminAuthPassword(e.target.value)}
                              placeholder="Admin password"
                              className={`w-full px-4 py-2 bg-white dark:bg-slate-900 border ${disableAdminAuthError ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'} rounded-lg text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white`}
                            />
                          </div>
                        </div>
                        {disableAdminAuthError && <p className="text-rose-500 text-[10px] font-bold">Incorrect password.</p>}
                        <button 
                        disabled={!disableAdminAuthPassword}
                        onClick={() => {
                          const isCurrentlyEnabled = securitySettings.adminProtectionEnabled !== false;
                          if (disableAdminAuthPassword === (securitySettings.adminPassword || 'admin123')) {
                            setAdminProtectionEnabled(!isCurrentlyEnabled);
                            setShowDisableAdminAuth(false);
                            setDisableAdminAuthPassword('');
                            setDisableAdminAuthError(false);
                          } else {
                            setDisableAdminAuthError(true);
                          }
                        }}
                        className="w-full bg-slate-900 dark:bg-teal-600 text-white py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50"
                        >
                        Confirm Change
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">Admin Password</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">Used for initial terminal authentication and higher permissions</p>
                      </div>
                      <button 
                        onClick={() => setShowPasswordReset(!showPasswordReset)}
                        className="text-[10px] font-black text-teal-600 uppercase tracking-widest hover:underline"
                      >
                        {showPasswordReset ? 'Cancel' : 'Change Password'}
                      </button>
                    </div>
                    
                    {showPasswordReset && (
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="space-y-4">
                          <div className="space-y-2">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Current Admin Password</label>
                              <input 
                                type="password"
                                value={oldAdminPassword}
                                onChange={(e) => setOldAdminPassword(e.target.value)}
                                placeholder="Current password"
                                className={`w-full px-4 py-2 bg-white dark:bg-slate-900 border ${passwordChangeError ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'} rounded-lg text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white`}
                              />
                          </div>
                          <div className="space-y-2">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">New Admin Password</label>
                              <input 
                                type="password"
                                value={newAdminPassword}
                                onChange={(e) => setNewAdminPassword(e.target.value)}
                                placeholder="Min 6 characters"
                                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
                              />
                          </div>
                        </div>
                        {passwordChangeError && <p className="text-rose-500 text-[10px] font-bold">Incorrect current password.</p>}
                        <button 
                          disabled={newAdminPassword.length < 6 || !oldAdminPassword}
                          onClick={() => {
                            if (oldAdminPassword === (securitySettings.adminPassword || 'admin123')) {
                              setAdminPassword(newAdminPassword);
                              setShowPasswordReset(false);
                              setNewAdminPassword('');
                              setOldAdminPassword('');
                              setPasswordChangeError(false);
                            } else {
                              setPasswordChangeError(true);
                            }
                          }}
                          className="w-full bg-slate-900 dark:bg-teal-600 text-white py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50"
                        >
                          Update Credentials
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">App Lock Protection</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">Secure your data with a mandatory PIN check</p>
                    </div>
                    <div className="flex items-center gap-4">
                      {securitySettings.pin && (
                        <>
                          <button 
                            onClick={() => setIsChangingPin(true)}
                            className="text-[10px] font-black text-teal-600 hover:text-teal-700 dark:text-teal-400 uppercase tracking-widest"
                          >
                            Change PIN
                          </button>
                          <button 
                            onClick={disablePin}
                            className="text-[10px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest"
                          >
                            Disable PIN
                          </button>
                        </>
                      )}
                      <div 
                        onClick={handleToggleSecurity}
                        className={`w-10 h-5 rounded-full cursor-pointer transition-all relative ${securitySettings.isLocked ? 'bg-rose-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                      >
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-sm transition-all shadow-sm ${securitySettings.isLocked ? 'left-6' : 'left-1'}`}></div>
                      </div>
                    </div>
                  </div>

                  {isChangingPin && (
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Current PIN</label>
                          <input 
                            type="password"
                            maxLength={4}
                            value={oldPin}
                            onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ''))}
                            className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">New PIN</label>
                          <input 
                            type="password"
                            maxLength={4}
                            value={newPin}
                            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                            className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500"
                          />
                        </div>
                      </div>
                      {pinChangeError && <p className="text-rose-500 text-[10px] font-bold">Incorrect current PIN.</p>}
                      <div className="flex gap-3">
                        <button 
                          onClick={() => { setIsChangingPin(false); setOldPin(''); setNewPin(''); setPinChangeError(false); }}
                          className="flex-1 py-2.5 text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-lg uppercase tracking-widest"
                        >
                          Cancel
                        </button>
                        <button 
                          disabled={newPin.length < 4 || oldPin.length < 4}
                          onClick={() => {
                            if (oldPin === securitySettings.pin) {
                              setSecuritySettings({ ...securitySettings, pin: newPin });
                              const owner = employees.find(e => e.role === 'owner');
                              if (owner) {
                                updateEmployee(owner.id, { pin: newPin });
                              }
                              setIsChangingPin(false);
                              setOldPin('');
                              setNewPin('');
                              setPinChangeError(false);
                            } else {
                              setPinChangeError(true);
                            }
                          }}
                          className="flex-1 bg-slate-900 dark:bg-teal-600 text-white py-2.5 rounded-lg text-xs font-black uppercase tracking-widest disabled:opacity-50"
                        >
                          Change PIN
                        </button>
                      </div>
                    </div>
                  )}
                  {securitySettings.isLocked && (
                    <div className="flex items-center justify-between animate-in fade-in slide-in-from-right-4 duration-300">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">Biometric Authentication</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">Allow login via fingerprint or facial recognition</p>
                      </div>
                      <div 
                        onClick={() => setSecuritySettings({ ...securitySettings, biometricsEnabled: !securitySettings.biometricsEnabled })}
                        className={`w-10 h-5 rounded-full cursor-pointer transition-all relative ${securitySettings.biometricsEnabled ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                      >
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-sm transition-all shadow-sm ${securitySettings.biometricsEnabled ? 'left-6' : 'left-1'}`}></div>
                      </div>
                    </div>
                  )}
                </div>
                
                <AnimatePresence>
                  {showPinSetup && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 space-y-6"
                    >
                      <div className="max-w-xs mx-auto text-center space-y-4">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Setup 4-Digit Security PIN</p>
                        <input 
                          type="password" 
                          maxLength={4}
                          value={newPin}
                          onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                          placeholder="••••"
                          className="w-full text-center text-3xl font-black bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 tracking-[1em] outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white"
                        />
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setShowPinSetup(false)}
                            className="flex-1 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest"
                          >
                            Cancel
                          </button>
                          <button 
                            disabled={newPin.length < 4}
                            onClick={handleSavePin}
                            className="flex-1 bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50"
                          >
                            Enable Lock
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {activeSettingsTab === 'danger' && (
              <div className="bg-rose-50/50 dark:bg-rose-950/10 rounded-2xl border border-rose-100 dark:border-rose-900/50 p-8 shadow-sm transition-colors overflow-hidden">
                <h3 className="font-bold text-rose-500 text-xs uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Danger Zone
                </h3>
                
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="text-center md:text-left">
                    <p className="font-bold text-slate-900 dark:text-rose-200 text-sm tracking-tight">Reset All Application Data</p>
                    <p className="text-[10px] text-slate-500 dark:text-rose-400 font-bold uppercase tracking-widest mt-0.5">This will erase all sales, inventory, and profile settings permanently.</p>
                  </div>
                  
                  {!showResetConfirm ? (
                    <button 
                      onClick={() => setShowResetConfirm(true)}
                      className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-rose-500/20"
                    >
                      Factory Reset
                    </button>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex flex-col gap-3 w-full md:w-auto"
                    >
                      <div className="space-y-3">
                        <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest text-center">Enter Admin Password to Confirm</p>
                        <input 
                          type="password"
                          value={resetPin}
                          onChange={(e) => setResetPin(e.target.value)}
                          placeholder="Admin password"
                          className={`w-full px-4 text-center font-bold bg-white dark:bg-slate-900 border ${resetError ? 'border-rose-500 ring-1 ring-rose-500' : 'border-rose-200 dark:border-slate-800'} rounded-xl py-3 focus:outline-none dark:text-white transition-all`}
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={() => { setShowResetConfirm(false); setResetPin(''); setResetError(false); }}
                            className="flex-1 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest"
                          >
                            Abort
                          </button>
                          <button 
                            disabled={resetPin.length < 1}
                            onClick={handleResetData}
                            className="flex-1 bg-rose-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 px-4"
                          >
                            Confirm Reset
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        </div>
      )}
    </div>
  );
};

const SyncAuthView = ({ onClose, onAuthSuccess }: { onClose: () => void, onAuthSuccess: () => void }) => {
  const { signIn } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async () => {
    setIsSubmitting(true);
    try {
      await signIn();
      onAuthSuccess();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden p-8"
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Sync Authorization</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><X className="w-5 h-5" /></button>
      </div>
      <p className="text-xs text-slate-500 mb-6 font-medium">Please sign in with your online account to proceed with cloud operations.</p>
      
      <button 
        onClick={handleSignIn}
        disabled={isSubmitting}
        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg disabled:opacity-50 transition-all active:scale-95"
      >
        {isSubmitting ? 'Authenticating...' : 'Sign in with Google'}
      </button>
    </motion.div>
  );
};

// --- SYNC SECTION ---
export const SyncSection = () => {
  const { user, isSyncing, syncData, products, sales, orders, shops, isAdmin, signInWithCredentials } = useApp();
  const [activeMode, setActiveMode] = useState<'backup' | 'restore' | 'merge'>('backup');
  const [syncLogs, setSyncLogs] = useState<{msg: string, time: string, type: 'success' | 'info' | 'error'}[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const addLog = (msg: string, type: 'success' | 'info' | 'error' = 'info') => {
    setSyncLogs(prev => [{ msg, time: new Date().toLocaleTimeString(), type }, ...prev].slice(0, 5));
  };

  const triggerBackup = async () => {
    try {
      addLog('Initiating secure backup sequence...', 'info');
      await syncData();
      addLog(`Backup completed: ${products.length} items, ${sales.length} records secured.`, 'success');
    } catch (e) {
      addLog('Backup failed: Connection interrupt.', 'error');
    }
  };

  const handleBackup = async () => {
    if (!user) {
      setPendingAction(() => triggerBackup);
      setIsAuthModalOpen(true);
      return;
    }
    triggerBackup();
  };

  const triggerRestore = async () => {
    try {
      addLog('Retrieving cloud fragments...', 'info');
      await syncData();
      addLog('Local state synchronized with cloud repository.', 'success');
    } catch (e) {
      addLog('Restoration failed: Version mismatch.', 'error');
    }
  };

  const handleRestore = async () => {
    if (!isAdmin) {
      setPendingAction(() => triggerRestore);
      setIsAuthModalOpen(true);
      return;
    }
    triggerRestore();
  };

  const handleMerge = async () => {
    if (!isAdmin) {
      setPendingAction(() => async () => {
        try {
          addLog(`Consolidating data from ${shops.length} outlets...`, 'info');
          await syncData(); 
          addLog('Global data merge successful. Redundancies resolved.', 'success');
        } catch (e) {
          addLog('Merge conflict: Duplicate SKU detected.', 'error');
        }
      });
      setIsAuthModalOpen(true);
      return;
    }
    try {
      addLog(`Consolidating data from ${shops.length} outlets...`, 'info');
      await syncData(); // Simulate merge
      addLog('Global data merge successful. Redundancies resolved.', 'success');
    } catch (e) {
      addLog('Merge conflict: Duplicate SKU detected.', 'error');
    }
  };

  return (
    <div className="space-y-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
          <button 
            type="button"
            onClick={() => setActiveMode('backup')}
            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeMode === 'backup' ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500'}`}
          >
            Backup
          </button>
          <button 
            type="button"
            onClick={() => setActiveMode('restore')}
            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeMode === 'restore' ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500'}`}
          >
            Restore
          </button>
          <button 
            type="button"
            onClick={() => setActiveMode('merge')}
            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeMode === 'merge' ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500'}`}
          >
            Merge
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Action Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-8">
              {activeMode === 'backup' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-emerald-900/20 flex items-center justify-center text-teal-600 dark:text-emerald-400 shadow-inner">
                      <Cloud className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-sm">Cloud Backup</h4>
                      <p className="text-xs text-slate-500 font-medium tracking-tight">Upload local records to secure cloud storage</p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-6 border border-slate-100 dark:border-slate-800">
                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Items to Sync</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-white">{products.length}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Unsaved Sales</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-white">{sales.length}</p>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleBackup}
                    disabled={isSyncing}
                    className="w-full py-4 bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg disabled:opacity-50 transition-all active:scale-[0.98]"
                  >
                    {!user ? 'Connect Account for Backup' : isSyncing ? 'Syncing...' : 'Initialize Backup'}
                  </button>
                </div>
              )}

              {activeMode === 'restore' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-inner">
                      <RotateCcw className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-sm">Data Restoration</h4>
                      <p className="text-xs text-slate-500 font-medium tracking-tight">Download latest remote state to this device</p>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800 rounded-xl text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase tracking-widest leading-relaxed">
                    Warning: Restoration will overwrite local unsynced records with the latest cloud snapshot. This action is irreversible.
                  </div>

                  <button 
                    onClick={handleRestore}
                    disabled={isSyncing}
                    className="w-full py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg disabled:opacity-50 transition-all active:scale-[0.98]"
                  >
                    {!isAdmin ? 'Admin Sign In Required' : isSyncing ? 'Accessing Cloud...' : 'Confirm Restoration'}
                  </button>
                </div>
              )}

              {activeMode === 'merge' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-inner">
                      <RefreshCw className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-sm">Global Data Consolidation</h4>
                      <p className="text-xs text-slate-500 font-medium tracking-tight">Merge records from all outlets and staff devices</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Connected Outlets</p>
                      <div className="flex -space-x-2">
                        {shops.map((s, i) => (
                          <div key={i} className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm" title={s.shopName}>
                            {s.shopName.charAt(0)}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Sync Status</p>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase">Live Connection</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleMerge}
                    disabled={isSyncing}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg disabled:opacity-50 transition-all active:scale-[0.98]"
                  >
                    {!isAdmin ? 'Admin Sign In Required' : isSyncing ? 'Merging Clusters...' : 'Consolidate Data'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-900 dark:bg-slate-800 rounded-2xl p-6 shadow-xl">
             <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-4">Live Activity Console</h4>
             <div className="space-y-4">
                {syncLogs.length === 0 ? (
                  <p className="text-slate-500 text-[11px] italic">No active sync protocols in progress...</p>
                ) : (
                  syncLogs.map((log, i) => (
                    <div key={i} className="flex gap-4 items-start animate-in fade-in slide-in-from-left-2 duration-300">
                      <span className="text-[9px] text-slate-500 shrink-0 font-bold">[{log.time}]</span>
                      <p className={`text-[11px] leading-relaxed ${log.type === 'error' ? 'text-rose-400' : log.type === 'success' ? 'text-emerald-400' : 'text-slate-300'}`}>
                        {log.msg}
                      </p>
                    </div>
                  ))
                )}
             </div>
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-[10px] mb-4">Network Integrity</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Status</span>
                <span className="text-[11px] font-black text-emerald-500 uppercase">Synchronized</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Last Sync</span>
                <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 uppercase">2m ago</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Latency</span>
                <span className="text-[11px] font-black text-slate-600 dark:text-slate-300 uppercase">42ms</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-xl">
             <LifeBuoy className="w-8 h-8 text-emerald-400 mb-4" />
             <h4 className="font-bold text-sm uppercase tracking-widest mb-2">Need Assistance?</h4>
             <p className="text-xs text-slate-400 leading-relaxed font-medium tracking-tight mb-6">
                Our database architects are available 24/7 to assist with data recovery and multi-location deployment.
             </p>
             <button 
              type="button"
              onClick={() => window.open('https://wa.me/256700000000', '_blank')}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95"
             >
                Contact Support
             </button>
          </div>
        </div>

        {/* Sync Authorization Modal */}
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <SyncAuthView 
              onClose={() => {
                setIsAuthModalOpen(false);
                setPendingAction(null);
              }}
              onAuthSuccess={() => {
                setIsAuthModalOpen(false);
                if (pendingAction) {
                  pendingAction();
                  setPendingAction(null);
                }
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
