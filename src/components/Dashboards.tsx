import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, 
  AlertCircle, 
  Clock, 
  DollarSign, 
  Package, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingDown,
  ExternalLink,
  ChevronRight,
  Users,
  Bell
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { motion } from 'motion/react';

const weeklyData = [
  { name: 'Mon', sales: 4000, orders: 24 },
  { name: 'Tue', sales: 3000, orders: 13 },
  { name: 'Wed', sales: 2000, orders: 98 },
  { name: 'Thu', sales: 2780, orders: 39 },
  { name: 'Fri', sales: 1890, orders: 48 },
  { name: 'Sat', sales: 2390, orders: 38 },
  { name: 'Sun', sales: 3490, orders: 43 },
];

const monthlyData = [
  { name: 'Week 1', sales: 15400, orders: 150 },
  { name: 'Week 2', sales: 12100, orders: 120 },
  { name: 'Week 3', sales: 18900, orders: 180 },
  { name: 'Week 4', sales: 14500, orders: 140 },
];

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
        <p className={`text-xs font-bold mb-1 ${isPrimary ? 'text-teal-100' : titleColor || 'text-slate-500'}`}>
          {title}
        </p>
        <h3 className={`text-2xl font-bold tracking-tight ${isPrimary ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
          {value}
        </h3>
      </div>
    </div>
  </div>
);

export const RetailerDashboard = () => {
   const { sales, setActiveTab, products, currentShopId, currentShop } = useApp();
  const [showTrend, setShowTrend] = React.useState(false);
  const [timeRange, setTimeRange] = React.useState<'weekly' | 'monthly'>('weekly');
  
  const shopSales = sales.filter(s => s.shopId === currentShopId);
  const shopProducts = products.filter(p => p.shopId === currentShopId);

  const totalSales = shopSales.reduce((acc, s) => acc + s.totalPrice, 0);
  const totalCredit = shopSales
    .filter(s => s.paymentMethod === 'credit')
    .reduce((acc, s) => acc + (s.totalPrice - (s.paidAmount || 0)), 0);

  const totalProfit = shopSales.reduce((acc, s) => {
    const product = shopProducts.find(p => p.id === s.productId);
    const cost = (product?.costPrice || 0) * s.quantity;
    return acc + (s.totalPrice - cost);
  }, 0);

  const totalCustomers = new Set(shopSales.filter(s => s.customerName).map(s => s.customerName)).size || 0;

  const displayData = timeRange === 'weekly' ? weeklyData : monthlyData;

  return (
    <div className="space-y-3 max-w-4xl mx-auto">
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 -mx-4 px-4 md:py-6 md:-mx-8 md:px-8 border-b border-slate-200 dark:border-slate-800 transition-all mb-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{currentShop?.shopName || 'Retailer Hub'}</h2>
        <p className="text-slate-500 dark:text-slate-400 font-bold font-mono text-[10px] tracking-tight uppercase tracking-widest leading-none">Performance Snapshot</p>
      </div>

      {/* App Alerts & Important Notifications */}
      <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200/50 dark:border-amber-900/30 p-2.5 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
        <div className="p-1.5 bg-amber-100 dark:bg-amber-900/40 rounded-lg shrink-0">
          <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        </div>
        <div className="flex-1">
          <p className="text-[10px] sm:text-xs font-bold text-amber-900 dark:text-amber-200">
            Low Stock Alert: 5 items are running low. Check your inventory.
          </p>
        </div>
        <button 
          onClick={() => setActiveTab('inventory')}
          className="text-[9px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest hover:underline px-2 shrink-0"
        >
          View
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard 
          title="Today's Revenue" 
          value={`Shs ${totalSales.toLocaleString()}`} 
          icon={TrendingUp} 
          isPrimary
          color=""
        />
        <StatCard 
          title="Today's Profit" 
          value={`Shs ${totalProfit.toLocaleString()}`} 
          icon={TrendingUp} 
          titleColor="text-teal-600 dark:text-emerald-400"
          color=""
        />
        <div onClick={() => setActiveTab('credit')} className="cursor-pointer">
          <StatCard 
            title="Today's Credit" 
            value={`Shs ${totalCredit.toLocaleString()}`} 
            icon={Clock} 
            titleColor="text-amber-500 dark:text-amber-400"
            color=""
          />
        </div>
        <StatCard 
          title="Customers" 
          value={totalCustomers} 
          icon={Users} 
          titleColor="text-indigo-500 dark:text-indigo-400"
          color=""
        />
      </div>

      <div className="bg-white dark:bg-[#0c1522] rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-300 overflow-hidden">
        {!showTrend ? (
          <div className="p-3 px-5 flex items-center justify-between bg-white dark:bg-[#0c1522] transition-colors gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-50 dark:bg-emerald-900/20 rounded-full flex items-center justify-center text-[#004d40] dark:text-emerald-400 shrink-0">
                 <TrendingUp className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-slate-900 dark:text-white text-xs tracking-tight">Sales Analytics Hub</h3>
                <p className="text-[9px] text-slate-400 font-medium">Weekly performance insights available</p>
              </div>
            </div>
            <button 
              onClick={() => setShowTrend(true)}
              className="px-3 py-2 bg-[#004d40] dark:bg-emerald-600 text-white font-black text-[9px] rounded-lg hover:bg-[#00332a] dark:hover:bg-emerald-700 transition-all uppercase tracking-[0.1em] shrink-0"
            >
              View Trend
            </button>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-5"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#004d40] dark:text-emerald-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Sales Trend</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex bg-slate-50 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-100 dark:border-slate-700">
                   <button 
                     onClick={() => setTimeRange('weekly')}
                     className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                       timeRange === 'weekly' 
                         ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                         : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                     }`}
                   >
                     Weekly
                   </button>
                   <button 
                     onClick={() => setTimeRange('monthly')}
                     className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                       timeRange === 'monthly' 
                         ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                         : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                     }`}
                   >
                     Monthly
                   </button>
                </div>
                <button 
                  onClick={() => setShowTrend(false)}
                  className="p-1 px-2 text-[10px] font-black text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors uppercase tracking-widest"
                >
                  Hide
                </button>
              </div>
            </div>
            
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={displayData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#004d40" stopOpacity={0.05}/>
                      <stop offset="95%" stopColor="#004d40" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 10}} 
                    dy={10}
                  />
                  <YAxis hide />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-slate-800 p-2 rounded-xl shadow-lg border border-slate-50 dark:border-slate-700">
                            <p className="text-[10px] font-bold text-slate-500">{payload[0].payload.name}</p>
                            <p className="text-[10px] font-bold text-[#004d40] dark:text-emerald-400">
                              Shs {payload[0].value?.toLocaleString()}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ stroke: '#004d40', strokeWidth: 1, strokeDasharray: '4 4' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#004d40" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorSales)"
                    dot={{ fill: '#004d40', strokeWidth: 2, r: 4, stroke: '#fff' }}
                    activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex justify-end">
              <button 
                onClick={() => setShowTrend(false)}
                className="text-[9px] font-black text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-[0.2em]"
              >
                Hide Analysis
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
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
    </div>
  );
};
