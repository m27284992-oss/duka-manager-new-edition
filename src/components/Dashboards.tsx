import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, 
  Clock, 
  Package, 
  ArrowUpRight, 
  Users,
  Bell,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { motion } from 'motion/react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: number;
  color: string;
  titleColor?: string;
}

const StatCard = ({ title, value, icon: Icon, trend, color, isPrimary, titleColor }: StatCardProps & { isPrimary?: boolean }) => (
  <div className={`p-5 rounded-2xl transition-all shadow-sm ${
    isPrimary 
      ? 'bg-[#004d40] dark:bg-[#002d26] border-none text-white' 
      : 'bg-white dark:bg-[#0c1522] border border-slate-100 dark:border-slate-800'
  }`}>
    <div className="flex flex-col gap-3">
      <div className={`w-fit p-2 rounded-xl ${isPrimary ? 'bg-white/10' : 'bg-slate-50 dark:bg-slate-800'}`}>
        <Icon className={`w-5 h-5 ${isPrimary ? 'text-white' : titleColor || 'text-teal-600'}`} />
      </div>
      <div>
        <p className={`text-[10px] font-black mb-1 uppercase tracking-widest leading-none ${isPrimary ? 'text-teal-100' : titleColor || 'text-slate-400'}`}>
          {title}
        </p>
        <h3 className={`text-2xl font-black tracking-tight ${isPrimary ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
          {value}
        </h3>
      </div>
    </div>
  </div>
);

export const RetailerDashboard = () => {
   const { sales, setActiveTab, products, currentShopId, currentShop } = useApp();
  
  const shopSales = sales.filter(s => s.shopId === currentShopId);
  const shopProducts = products.filter(p => p.shopId === currentShopId);

  // Filter today's sales
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const todaySales = shopSales.filter(s => s.date === today);

  const totalSalesToday = todaySales.reduce((acc, s) => acc + s.totalPrice, 0);
  const totalProfitToday = todaySales.reduce((acc, s) => {
    const product = shopProducts.find(p => p.id === s.productId);
    const cost = (product?.costPrice || 0) * s.quantity;
    return acc + (s.totalPrice - cost);
  }, 0);

  const totalCreditToday = todaySales
    .filter(s => s.paymentMethod === 'credit')
    .reduce((acc, s) => acc + (s.totalPrice - (s.paidAmount || 0)), 0);

  const totalCustomersToday = new Set(todaySales.filter(s => s.customerName).map(s => s.customerName)).size || 0;

  // Alerts Logic
  const lowStockProducts = shopProducts.filter(p => p.quantity <= p.minStockLevel);
  const expiringProducts = shopProducts.filter(p => {
    if (!p.expiryDate) return false;
    const expiry = new Date(p.expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7; // Expiring within a week
  });
  const expiredProducts = shopProducts.filter(p => {
    if (!p.expiryDate) return false;
    return new Date(p.expiryDate) < new Date();
  });

  const totalAlerts = lowStockProducts.length + expiringProducts.length + expiredProducts.length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-24 md:pb-8">
      <div className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md py-4 -mx-4 px-4 md:py-6 md:-mx-8 md:px-8 border-b border-slate-200 dark:border-slate-800 transition-all flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">{currentShop?.shopName || 'Retailer Hub'}</h2>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-[10px] tracking-widest uppercase leading-none mt-1">Operational Command</p>
        </div>
        <div className="relative">
          <button 
            onClick={() => setActiveTab('inventory')}
            className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-all relative group"
          >
            <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:scale-110 transition-transform" />
            {totalAlerts > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full text-[8px] font-black text-white flex items-center justify-center">
                {totalAlerts}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Critical Alerts Console */}
      {totalAlerts > 0 && (
        <div className="grid grid-cols-1 gap-2">
          {expiredProducts.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-rose-50 dark:bg-rose-900/10 border border-rose-200/50 dark:border-rose-900/30 p-3 rounded-xl flex items-center gap-3"
            >
              <div className="p-1.5 bg-rose-100 dark:bg-rose-900/40 rounded-lg shrink-0">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-black text-rose-900 dark:text-rose-200 uppercase tracking-wider">Expired Inventory Detection</p>
                <p className="text-[10px] text-rose-700 dark:text-rose-400 font-bold">{expiredProducts.length} items have passed their expiry date. Immediate removal required.</p>
              </div>
              <button onClick={() => setActiveTab('inventory')} className="text-[9px] font-black text-rose-700 dark:text-rose-400 uppercase tracking-widest bg-rose-100 dark:bg-rose-900/40 px-3 py-1.5 rounded-lg active:scale-95 transition-all">Resolve</button>
            </motion.div>
          )}

          {expiringProducts.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200/50 dark:border-amber-900/30 p-3 rounded-xl flex items-center gap-3"
            >
              <div className="p-1.5 bg-amber-100 dark:bg-amber-900/40 rounded-lg shrink-0">
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-black text-amber-900 dark:text-amber-200 uppercase tracking-wider">Expiry Warning</p>
                <p className="text-[10px] text-amber-700 dark:text-amber-400 font-bold">{expiringProducts.length} items will expire within 7 days. Discounting recommended.</p>
              </div>
              <button onClick={() => setActiveTab('inventory')} className="text-[9px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest bg-amber-100 dark:bg-amber-900/40 px-3 py-1.5 rounded-lg active:scale-95 transition-all">Manage</button>
            </motion.div>
          )}

          {lowStockProducts.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-teal-50 dark:bg-teal-900/10 border border-teal-200/50 dark:border-teal-900/30 p-3 rounded-xl flex items-center gap-3"
            >
              <div className="p-1.5 bg-teal-100 dark:bg-teal-900/40 rounded-lg shrink-0">
                <Package className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-black text-teal-900 dark:text-teal-200 uppercase tracking-wider">Stock Depletion Alert</p>
                <p className="text-[10px] text-teal-700 dark:text-teal-400 font-bold">{lowStockProducts.length} items are below critical storage levels.</p>
              </div>
              <button onClick={() => setActiveTab('inventory')} className="text-[9px] font-black text-teal-700 dark:text-teal-400 uppercase tracking-widest bg-teal-100 dark:bg-teal-900/40 px-3 py-1.5 rounded-lg active:scale-95 transition-all">Restock</button>
            </motion.div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          title="Gross Revenue (Today)" 
          value={`Shs ${totalSalesToday.toLocaleString()}`} 
          icon={ArrowUpRight} 
          isPrimary
          color=""
        />
        <StatCard 
          title="Net Profit (Today)" 
          value={`Shs ${totalProfitToday.toLocaleString()}`} 
          icon={TrendingUp} 
          titleColor="text-teal-600 dark:text-emerald-400"
          color=""
        />
        <div onClick={() => setActiveTab('credit')} className="cursor-pointer">
          <StatCard 
            title="Today's Credit" 
            value={`Shs ${totalCreditToday.toLocaleString()}`} 
            icon={Clock} 
            titleColor="text-amber-500 dark:text-amber-400"
            color=""
          />
        </div>
        <StatCard 
          title="Customers (Today)" 
          value={totalCustomersToday} 
          icon={Users} 
          titleColor="text-indigo-500 dark:text-indigo-400"
          color=""
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between pt-4">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-[0.2em] opacity-70">Main Operations</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
           <button 
             onClick={() => setActiveTab('sales')}
             className="flex items-center gap-4 p-6 bg-[#004d40] text-white rounded-2xl hover:bg-[#00332a] transition-all shadow-xl shadow-teal-900/10 active:scale-95 text-left border-none"
           >
              <div className="p-3 bg-white/10 rounded-xl shrink-0">
                 <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <div>
                 <p className="text-lg font-black leading-tight uppercase tracking-wider">Record Sale</p>
                 <p className="text-xs text-teal-100 font-medium opacity-80">Instant transaction</p>
              </div>
           </button>
           <button 
             onClick={() => setActiveTab('inventory')}
             className="flex items-center gap-4 p-6 bg-white dark:bg-[#0c1522] border-2 border-teal-600/20 dark:border-teal-500/20 rounded-2xl hover:border-teal-500 transition-all shadow-lg active:scale-95 text-left group"
           >
              <div className="p-3 bg-teal-50 dark:bg-teal-900/40 rounded-xl shrink-0 group-hover:bg-teal-100 transition-colors">
                 <Package className="w-8 h-8 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                 <p className="text-lg font-black text-slate-900 dark:text-white leading-tight uppercase tracking-wider">Manage Stock</p>
                 <p className="text-xs text-slate-400 font-medium">Inventory control</p>
              </div>
           </button>
        </div>
      </div>

      <div className="pt-8">
        <button 
          onClick={() => setActiveTab('reports')}
          className="w-full flex items-center justify-between p-4 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
        >
          <div className="flex items-center gap-3">
             <ArrowUpRight className="w-5 h-5 text-teal-600" />
             <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest">View Detailed Analytics & Reports</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </div>
  );
};
