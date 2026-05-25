import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Banknote, CalendarDays, Plus, Clock, Search, X, Check, Trash2, Wallet, Package, Edit, User, Briefcase, Tag, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ServiceIncomeSection = () => {
  const { sales, addSale, currentShopId, currentShop } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const shopIncome = sales.filter(s => s.shopId === currentShopId);
  const filteredIncome = shopIncome.filter(s => 
    s.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.customerName && s.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  const totalIncome = shopIncome.reduce((sum, s) => sum + s.totalPrice, 0);

  const [newIncome, setNewIncome] = useState({
    serviceName: '',
    clientName: '',
    amount: '',
    paymentMethod: 'cash' as 'cash'|'mobile_money'|'credit',
    amountPaid: '' // For credit
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newIncome.serviceName && newIncome.amount) {
      await addSale({
        productId: 'service-' + Math.random().toString(36).substr(2, 9),
        productName: newIncome.serviceName,
        quantity: 1,
        totalPrice: Number(newIncome.amount),
        paymentMethod: newIncome.paymentMethod,
        customerName: newIncome.clientName || undefined,
        paidAmount: newIncome.paymentMethod === 'credit' ? Number(newIncome.amountPaid) || 0 : Number(newIncome.amount),
        soldBy: currentShop?.ownerName || 'Admin',
        date: new Date().toISOString().split('T')[0]
      });
      setIsAddModalOpen(false);
      setNewIncome({ serviceName: '', clientName: '', amount: '', paymentMethod: 'cash', amountPaid: '' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 px-0 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 transition-all">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search recorded income..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border-none rounded-full text-xs font-bold outline-none focus:ring-1 focus:ring-emerald-500 transition-all dark:text-white"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block pr-4 border-r border-slate-200 dark:border-slate-800">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Income</p>
            <p className="text-xl font-black text-emerald-500 tracking-tighter">SHS{totalIncome.toLocaleString()}</p>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-2.5 rounded-full shadow-lg shadow-emerald-500/20 active:scale-95 transition-all text-xs font-bold uppercase tracking-widest shrink-0"
          >
            <Plus className="w-4 h-4" /> Record Income
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIncome.map((inc) => (
          <div key={inc.id} className="bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className={`px-2 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg ${
                  inc.paymentMethod === 'credit' ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400'
                }`}>
                  {inc.paymentMethod}
                </span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{inc.date}</span>
              </div>
              <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight line-clamp-2 mb-1">{inc.productName}</h4>
              {inc.customerName && <p className="text-xs font-bold text-indigo-500 uppercase tracking-wide">Client: {inc.customerName}</p>}
            </div>
            <div className="flex justify-between items-end border-t border-slate-50 dark:border-slate-800 pt-4 mt-4">
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Amount</p>
                <p className="text-lg font-black text-emerald-500 tracking-tighter">SHS{inc.totalPrice.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
        {filteredIncome.length === 0 && (
          <div className="col-span-full py-20 text-center">
             <Wallet className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
             <p className="text-sm font-bold text-slate-400 tracking-widest uppercase">No income recorded yet.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Record Income</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Briefcase className="w-3 h-3" /> Service Given</label>
                  <input 
                    required
                    autoFocus
                    type="text"
                    value={newIncome.serviceName}
                    onChange={(e) => setNewIncome({...newIncome, serviceName: e.target.value})}
                    placeholder="e.g. Haircut & Wash"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-emerald-500 transition-all dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><User className="w-3 h-3" /> Client Name (Optional)</label>
                  <input 
                    type="text"
                    value={newIncome.clientName}
                    onChange={(e) => setNewIncome({...newIncome, clientName: e.target.value})}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-emerald-500 transition-all dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Banknote className="w-3 h-3" /> Amount Charged (SHS)</label>
                  <input 
                    required
                    type="number"
                    value={newIncome.amount}
                    onChange={(e) => setNewIncome({...newIncome, amount: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-lg font-black text-emerald-500 outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Wallet className="w-3 h-3" /> Payment Method</label>
                  <select 
                    value={newIncome.paymentMethod}
                    onChange={(e) => setNewIncome({...newIncome, paymentMethod: e.target.value as any})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-emerald-500 transition-all dark:text-white"
                  >
                    <option value="cash">Cash</option>
                    <option value="mobile_money">Mobile Money</option>
                    <option value="credit">Credit / Deposit</option>
                  </select>
                </div>
                {newIncome.paymentMethod === 'credit' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Deposit Paid Now (SHS)</label>
                    <input 
                      type="number"
                      value={newIncome.amountPaid}
                      onChange={(e) => setNewIncome({...newIncome, amountPaid: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold text-amber-500 outline-none focus:ring-1 focus:ring-amber-500 transition-all"
                      placeholder="0 for fully unpaid"
                    />
                  </div>
                )}
                <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                  >
                    Save Record
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ExpensesSection = () => {
  const { expenses, addExpense, deleteExpense, currentShopId, isAdmin } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const shopExpenses = expenses.filter(e => e.shopId === currentShopId);
  const filteredExpenses = shopExpenses.filter(e => 
    e.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.category.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const totalExpenses = shopExpenses.reduce((sum, e) => sum + e.amount, 0);

  const [newExpense, setNewExpense] = useState({
    category: 'Operating' as const,
    description: '',
    amount: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newExpense.description && newExpense.amount) {
      await addExpense({
        category: newExpense.category as any,
        description: newExpense.description,
        amount: Number(newExpense.amount),
        date: new Date().toISOString().split('T')[0],
        recordedBy: 'Current User' // Could get from auth context
      });
      setIsAddModalOpen(false);
      setNewExpense({ category: 'Operating', description: '', amount: '' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 px-0 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 transition-all">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border-none rounded-full text-xs font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block pr-4 border-r border-slate-200 dark:border-slate-800">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Outgoing</p>
            <p className="text-xl font-black text-rose-500 tracking-tighter">SHS{totalExpenses.toLocaleString()}</p>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-rose-600 text-white px-6 py-2.5 rounded-full shadow-lg shadow-rose-500/20 active:scale-95 transition-all text-xs font-bold uppercase tracking-widest shrink-0"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExpenses.map((expense) => (
          <div key={expense.id} className="bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className="px-2 py-1 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-[9px] font-black uppercase tracking-widest rounded-lg">
                  {expense.category}
                </span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{expense.date}</span>
              </div>
              <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight line-clamp-2 mb-4">{expense.description}</h4>
            </div>
            <div className="flex justify-between items-end border-t border-slate-50 dark:border-slate-800 pt-4">
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Amount</p>
                <p className="text-lg font-black text-rose-500 tracking-tighter">SHS{expense.amount.toLocaleString()}</p>
              </div>
              {isAdmin && (
                <button 
                  onClick={() => {
                    if (window.confirm('Delete this expense record?')) {
                      deleteExpense(expense.id);
                    }
                  }}
                  className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                  title="Delete Expense"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        {filteredExpenses.length === 0 && (
          <div className="col-span-full py-20 text-center">
             <Banknote className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
             <p className="text-sm font-bold text-slate-400 tracking-widest uppercase">No expenses recorded.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Record Expense</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Tag className="w-3 h-3" /> Expense Category</label>
                  <select 
                    value={newExpense.category}
                    onChange={(e) => setNewExpense({...newExpense, category: e.target.value as any})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-rose-500 transition-all dark:text-white"
                  >
                    <option value="Operating">Operating Cost</option>
                    <option value="Purchase">Purchase/Stock</option>
                    <option value="Misc">Miscellaneous</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><FileText className="w-3 h-3" /> Description</label>
                  <input 
                    required
                    type="text"
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                    placeholder="e.g. Electricity Bill"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-rose-500 transition-all dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Banknote className="w-3 h-3" /> Amount (SHS)</label>
                  <input 
                    required
                    type="number"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-lg font-black text-rose-500 outline-none focus:ring-1 focus:ring-rose-500 transition-all"
                  />
                </div>
                <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-rose-500/20 active:scale-95 transition-all"
                  >
                    Record Expense
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ServicesCatalogSection = () => {
  const { products, addProduct, updateProduct, currentShopId } = useApp();
  const shopProducts = products.filter(p => p.shopId === currentShopId);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const filteredProducts = shopProducts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const [newPackage, setNewPackage] = useState({
    name: '',
    price: '',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPackage.name && newPackage.price) {
      if (editingId) {
        await updateProduct(editingId, {
          name: newPackage.name,
          price: Number(newPackage.price),
          category: newPackage.description || 'Package',
        });
      } else {
        await addProduct({
          name: newPackage.name,
          price: Number(newPackage.price),
          category: newPackage.description || 'Package',
          quantity: 9999, // Infinite quantity for services
          costPrice: 0,
          minStockLevel: 0,
          unit: 'pkg',
          sku: 'PKG-' + Math.random().toString(36).substr(2, 6).toUpperCase()
        });
      }
      setIsAddModalOpen(false);
      setEditingId(null);
      setNewPackage({ name: '', price: '', description: '' });
    }
  };

  const startEdit = (pkg: any) => {
    setEditingId(pkg.id);
    setNewPackage({
      name: pkg.name,
      price: pkg.price.toString(),
      description: pkg.category === 'Package' ? '' : pkg.category
    });
    setIsAddModalOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 px-0 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 transition-all">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search packages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border-none rounded-full text-xs font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
          />
        </div>

        <button 
          onClick={() => {
            setEditingId(null);
            setNewPackage({ name: '', price: '', description: '' });
            setIsAddModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 bg-teal-600 text-white px-6 py-2.5 rounded-full shadow-lg shadow-teal-500/20 active:scale-95 transition-all text-xs font-bold uppercase tracking-widest shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Package
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((pkg) => (
          <div key={pkg.id} className="bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all">
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className="px-2 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-900/20 dark:text-teal-400">
                  {pkg.category}
                </span>
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight mb-1">{pkg.name}</h4>
              <p className="text-sm font-black text-teal-500 tracking-tighter">SHS{pkg.price.toLocaleString()}</p>
            </div>
            
            <div className="mt-6 flex justify-end border-t border-slate-50 dark:border-slate-800 pt-3">
              <button onClick={() => startEdit(pkg)} className="p-1.5 text-slate-400 hover:text-teal-600 transition-colors">
                <Edit className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {filteredProducts.length === 0 && (
           <div className="col-span-full py-20 text-center">
             <Package className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
             <p className="text-sm font-bold text-slate-400 tracking-widest uppercase">No packages added.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">{editingId ? 'Edit Package' : 'New Package'}</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Package className="w-3 h-3" /> Package Name</label>
                  <input 
                    required
                    autoFocus
                    type="text"
                    value={newPackage.name}
                    onChange={(e) => setNewPackage({...newPackage, name: e.target.value})}
                    placeholder="e.g. Full Grooming"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><FileText className="w-3 h-3" /> Description (Optional)</label>
                  <input 
                    type="text"
                    value={newPackage.description}
                    onChange={(e) => setNewPackage({...newPackage, description: e.target.value})}
                    placeholder="e.g. VIP Service"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-teal-500 transition-all dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Banknote className="w-3 h-3" /> Price (SHS)</label>
                  <input 
                    required
                    type="number"
                    value={newPackage.price}
                    onChange={(e) => setNewPackage({...newPackage, price: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-lg font-black text-teal-600 outline-none focus:ring-1 focus:ring-teal-500 transition-all"
                  />
                </div>
                <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-teal-500/20 active:scale-95 transition-all"
                  >
                    {editingId ? 'Update Package' : 'Save Package'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const BookingsSection = () => {
  const { bookings, addBooking, updateBooking, deleteBooking, currentShopId, products, isAdmin, currentUser } = useApp();
  // We'll need to mock addBooking and updateBooking since we haven't checked if they are fully implemented in AppContext yet.
  
  const shopBookings = bookings.filter(b => b.shopId === currentShopId).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const shopProducts = products.filter(p => p.shopId === currentShopId);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newBooking, setNewBooking] = useState({
    clientName: '',
    serviceOrProduct: '',
    date: '',
    time: '',
    amount: '',
    paymentStatus: 'unpaid' as 'paid' | 'unpaid' | 'deposit',
    depositAmount: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newBooking.clientName && newBooking.serviceOrProduct) {
      await addBooking({
        clientName: newBooking.clientName,
        serviceOrProduct: newBooking.serviceOrProduct,
        date: newBooking.date,
        time: newBooking.time,
        amount: Number(newBooking.amount) || 0,
        paymentStatus: newBooking.paymentStatus,
        depositAmount: newBooking.paymentStatus === 'deposit' ? Number(newBooking.depositAmount) || 0 : undefined,
        status: 'pending',
        recordedBy: currentUser?.displayName || 'Admin'
      });
      setIsAddModalOpen(false);
      setNewBooking({ clientName: '', serviceOrProduct: '', date: '', time: '', amount: '', paymentStatus: 'unpaid', depositAmount: '' });
    }
  };

  const syncBookingCompletion = async (id: string) => {
     await updateBooking(id, { status: 'completed' });
  };
  
  const syncBookingDeletion = async (id: string) => {
     if(window.confirm('Delete appointment?')) {
        await deleteBooking(id);
     }
  };

  return (
    <div className="space-y-8">
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 py-4 px-0 flex flex-col md:flex-row md:items-center justify-end gap-4 border-b border-slate-200 dark:border-slate-800 transition-all">
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-full shadow-lg shadow-indigo-500/20 active:scale-95 transition-all text-xs font-bold uppercase tracking-widest shrink-0"
        >
          <Plus className="w-4 h-4" /> New Booking
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shopBookings.map((booking) => (
          <div key={booking.id} className={`bg-white dark:bg-[#0c1522] border rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all ${booking.status === 'completed' ? 'border-emerald-500/30 opacity-70' : 'border-slate-200 dark:border-slate-800'}`}>
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className={`px-2 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg ${
                  booking.status === 'completed' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400'
                }`}>
                  {booking.status}
                </span>
                <span className={`px-2 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg ${
                  booking.paymentStatus === 'paid' ? 'bg-teal-50 text-teal-600 dark:bg-teal-900/20 dark:text-teal-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400'
                }`}>
                  {booking.paymentStatus}{booking.paymentStatus === 'deposit' && booking.depositAmount ? ` (SHS ${booking.depositAmount.toLocaleString()})` : ''}
                </span>
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight mb-1">{booking.clientName}</h4>
              <p className="text-xs font-bold text-indigo-500 uppercase tracking-wide">{booking.serviceOrProduct}</p>
            </div>
            
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium">
                <Clock className="w-4 h-4" />
                <span>{booking.date || 'TBD'} @ {booking.time || 'TBD'}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-50 dark:border-slate-800 pt-3">
                <p className="font-black text-slate-900 dark:text-white">SHS{booking.amount.toLocaleString()}</p>
                
                    <div className="flex gap-2">
                      {booking.status !== 'completed' && (
                        <button onClick={() => syncBookingCompletion(booking.id)} className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors">
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      {isAdmin && (
                        <button onClick={() => syncBookingDeletion(booking.id)} className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors">
                            <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
              </div>
            </div>
          </div>
        ))}
        {shopBookings.length === 0 && (
           <div className="col-span-full py-20 text-center">
             <CalendarDays className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
             <p className="text-sm font-bold text-slate-400 tracking-widest uppercase">No upcoming bookings.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">New Appointment</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1 col-span-2">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><User className="w-3 h-3" /> Client Name</label>
                    <input 
                      required
                      type="text"
                      value={newBooking.clientName}
                      onChange={(e) => setNewBooking({...newBooking, clientName: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-1 col-span-2">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Package className="w-3 h-3" /> Service / Package</label>
                    <select 
                      required
                      value={newBooking.serviceOrProduct}
                      onChange={(e) => {
                        const pkg = shopProducts.find(p => p.name === e.target.value);
                        setNewBooking({
                          ...newBooking, 
                          serviceOrProduct: e.target.value,
                          amount: pkg ? pkg.price.toString() : newBooking.amount
                        });
                      }}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all dark:text-white"
                    >
                      <option value="" disabled>Select a package...</option>
                      {shopProducts.map(pkg => (
                        <option key={pkg.id} value={pkg.name}>{pkg.name} - SHS {pkg.price.toLocaleString()}</option>
                      ))}
                    </select>
                    {shopProducts.length === 0 && (
                      <p className="text-[10px] text-amber-500 mt-1 font-medium ml-1">Add packages in the Packages tab first.</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><CalendarDays className="w-3 h-3" /> Date</label>
                    <input 
                      type="date"
                      value={newBooking.date}
                      onChange={(e) => setNewBooking({...newBooking, date: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Clock className="w-3 h-3" /> Time</label>
                    <input 
                      type="time"
                      value={newBooking.time}
                      onChange={(e) => setNewBooking({...newBooking, time: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Banknote className="w-3 h-3" /> Amount (SHS)</label>
                    <input 
                      required
                      type="number"
                      value={newBooking.amount}
                      onChange={(e) => setNewBooking({...newBooking, amount: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Status</label>
                    <select 
                      value={newBooking.paymentStatus}
                      onChange={(e) => setNewBooking({...newBooking, paymentStatus: e.target.value as 'paid'|'unpaid'|'deposit'})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all dark:text-white"
                    >
                      <option value="unpaid">Unpaid</option>
                      <option value="deposit">Deposit</option>
                      <option value="paid">Fully Paid</option>
                    </select>
                  </div>
                  {newBooking.paymentStatus === 'deposit' && (
                    <div className="space-y-1 col-span-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Deposit Paid (SHS)</label>
                      <input 
                        required
                        type="number"
                        value={newBooking.depositAmount}
                        onChange={(e) => setNewBooking({...newBooking, depositAmount: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-bold outline-none focus:ring-1 focus:ring-amber-500 transition-all dark:text-white"
                      />
                    </div>
                  )}
                </div>
                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
                  >
                    Save Appointment
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
