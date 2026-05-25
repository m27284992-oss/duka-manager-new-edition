import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProductDetailModal } from './ProductDetailModal';
import { 
  Package, 
  ShoppingCart, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Truck,
  ArrowRight,
  Filter,
  Search
} from 'lucide-react';

export const OrdersSection = () => {
  const { orders, profile } = useApp();
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const filteredOrders = activeFilter === 'all' 
    ? orders 
    : orders.filter(o => o.status === activeFilter);

  return (
    <div className="space-y-8">
      <ProductDetailModal 
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
      />
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 -mx-4 px-4 md:py-6 md:-mx-8 md:px-8 flex flex-col md:flex-row md:items-center justify-end gap-6 border-b border-slate-200 dark:border-slate-800 transition-all">
        <button className="bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-5 py-2.5 rounded-md text-[10px] font-bold flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 uppercase tracking-widest">
           {profile === 'retailer' ? 'Submit Procurement' : 'Authorize Dispatch'}
        </button>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-4 no-scrollbar border-b border-slate-100 dark:border-slate-800">
        {['all', 'pending', 'shipped', 'delivered', 'cancelled'].map((filter) => (
          <button 
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap border ${
              activeFilter === filter 
                ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-600 shadow-sm' 
                : 'bg-white dark:bg-[#0c1522] text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div key={order.id} className="bg-white dark:bg-[#0c1522] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-teal-500 dark:hover:border-emerald-500 group flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className={`p-2 rounded-md ${
                  order.status === 'delivered' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50' : 
                  order.status === 'pending' ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 border border-teal-100 dark:border-teal-900/50' :
                  'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                }`}>
                  {order.status === 'delivered' ? <CheckCircle2 className="w-4 h-4" /> : 
                   order.status === 'pending' ? <Clock className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                </div>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold tracking-tighter uppercase tracking-widest bg-slate-50 dark:bg-[#050a11] px-2 py-0.5 rounded border border-slate-100 dark:border-slate-800">#{order.id.slice(0,8).toUpperCase()}</span>
              </div>
              
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1 tracking-tight italic">{order.productName}</h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-6">
                  {profile === 'retailer' ? `FROM: ${order.supplier}` : `TO: ${order.customer || 'Direct B2B Client'}`}
                </p>
                
                <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 mb-6">
                  <div>
                     <p className="text-[9px] uppercase font-black text-slate-300 dark:text-slate-600 tracking-widest mb-1 leading-none">Throughput</p>
                     <p className="text-xs font-bold text-slate-900 dark:text-slate-200">{order.quantity} Units</p>
                  </div>
                  <div className="text-right">
                     <p className="text-[9px] uppercase font-black text-slate-300 dark:text-slate-600 tracking-widest mb-1 leading-none">Timeline</p>
                     <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{order.date}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-auto">
                 <div className={`text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-[0.15em] border ${
                    order.status === 'delivered' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50' : 
                    order.status === 'pending' ? 'bg-teal-50 dark:bg-teal-900 text-teal-700 dark:text-teal-400 border-teal-100 dark:border-teal-900' : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                 }`}>
                   {order.status}
                 </div>
                 <button onClick={() => setSelectedOrder(order)} className="text-[10px] font-black text-teal-600 dark:text-emerald-400 flex items-center gap-1 group-hover:gap-2 transition-all uppercase tracking-widest">
                    Inspection <ArrowRight className="w-3 h-3" />
                 </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-28 text-center bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 border-dashed">
            <Package className="w-16 h-16 text-slate-200 dark:text-slate-800 mx-auto mb-6 opacity-40" />
            <p className="text-slate-400 dark:text-slate-600 font-bold text-xs tracking-widest uppercase">No logistical records detected in queue</p>
          </div>
        )}
      </div>
    </div>
  );
};
