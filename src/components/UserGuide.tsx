import React, { useState } from 'react';
import { Book, ChevronDown, ChevronUp, Package, ShoppingCart, BarChart2, Shield, Wifi, Users, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type GuideSection = {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
};

export const UserGuide = () => {
  const [expandedSection, setExpandedSection] = useState<string | null>('getting-started');

  const guideSections: GuideSection[] = [
    {
      id: 'getting-started',
      title: '1. Getting Started',
      icon: <Book className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      content: (
        <div className="space-y-4 text-sm leading-relaxed">
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Open the app.</strong></li>
            <li><strong>Log in</strong> with your PIN or password.</li>
            <li><strong>Choose your role:</strong> 👑 Owner, 🧑‍💼 Manager, 👷 Staff.</li>
            <li><strong>Select your business type:</strong> 🛒 Retail Shop or 🍴 Service Provider.</li>
          </ul>
        </div>
      )
    },
    {
      id: 'roles-permissions',
      title: '2. Roles & Permissions',
      icon: <Shield className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      content: (
        <div className="space-y-6 text-sm leading-relaxed">
          <div>
            <h4 className="font-bold flex items-center gap-2 mb-2">👑 Owner</h4>
            <ul className="list-disc pl-5 space-y-1">
               <li>Full control of the app.</li>
               <li>Can add/remove users.</li>
               <li>Can view and export all reports.</li>
               <li>Can edit or delete records.</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold flex items-center gap-2 mb-2">🧑‍💼 Manager</h4>
            <ul className="list-disc pl-5 space-y-1">
               <li>Can record sales, purchases, expenses, credit.</li>
               <li>Can manage inventory (retail) and bookings/orders (service).</li>
               <li>Can view reports but cannot delete records.</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold flex items-center gap-2 mb-2">👷 Staff</h4>
            <ul className="list-disc pl-5 space-y-1">
               <li>Can record daily sales or service income.</li>
               <li>Can add bookings/orders.</li>
               <li>Can update inventory.</li>
               <li>Can only see daily totals.</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'daily-records',
      title: '3. Daily Records',
      icon: <Package className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      content: (
        <div className="space-y-6 text-sm leading-relaxed">
          <div>
            <h4 className="font-bold flex items-center gap-2 mb-2">🛒 Retail Mode</h4>
            <ul className="list-disc pl-5 space-y-1">
               <li><strong>Sales (Money In):</strong> Record what customers paid.</li>
               <li><strong>Purchases (Goods Bought):</strong> Record what you spent on stock.</li>
               <li><strong>Expenses (Money Out):</strong> Rent, wages, transport.</li>
               <li><strong>Inventory:</strong> Add stock, check expiry dates.</li>
               <li><strong>Credit Sales:</strong> Record customers who owe money.</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold flex items-center gap-2 mb-2">🍴 Service Mode</h4>
            <ul className="list-disc pl-5 space-y-1">
               <li><strong>Service Income (Money In):</strong> Record fees from services.</li>
               <li><strong>Operating Costs (Money Out):</strong> Supplies, wages, rent.</li>
               <li><strong>Misc Expenses:</strong> Marketing, repairs, licenses.</li>
               <li><strong>Bookings/Orders:</strong> Add client appointments or table orders.</li>
               <li><strong>Credit Sales:</strong> Record unpaid services.</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'profit-loss',
      title: '4. Automatic Profit/Loss',
      icon: <BarChart2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      content: (
        <div className="space-y-4 text-sm leading-relaxed">
          <p>The app calculates profit or loss instantly.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong className="text-emerald-600 dark:text-emerald-400">Green = Profit</strong></li>
            <li><strong className="text-red-500 dark:text-red-400">Red = Loss</strong></li>
          </ul>
        </div>
      )
    },
    {
      id: 'reports-alerts',
      title: '5. Reports & Alerts',
      icon: <BarChart2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      content: (
        <div className="space-y-4 text-sm leading-relaxed">
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Reports:</strong> Daily, weekly, monthly summaries with charts.</li>
            <li><strong>Reminders:</strong> "Don't forget to record today's sales."</li>
            <li><strong>Alerts:</strong> "Expenses are higher than income today" or "Goods are expiring soon."</li>
          </ul>
        </div>
      )
    },
    {
      id: 'multi-user',
      title: '6. Multi-User Access',
      icon: <Users className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      content: (
        <div className="space-y-4 text-sm leading-relaxed">
          <ul className="list-disc pl-5 space-y-2">
            <li>Owner can add users with roles (Manager, Staff).</li>
            <li>Each user logs in with their PIN.</li>
            <li><strong>Dashboards are role-specific:</strong>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li><strong>Owner</strong> → Full control.</li>
                <li><strong>Manager</strong> → Operational tools.</li>
                <li><strong>Staff</strong> → Daily entry tools.</li>
              </ul>
            </li>
          </ul>
        </div>
      )
    }
  ];

  return (
    <div className="bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-xl shadow-slate-200/20 dark:shadow-none">
      <div className="p-4 md:p-6 space-y-4">
        {guideSections.map((section) => (
          <div 
            key={section.id}
            className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-[#111c2c] transition-all"
          >
            <button
              onClick={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
              className="w-full flex items-center justify-between p-5 text-left focus:outline-none focus:bg-slate-50 dark:focus:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                 <div className="p-2 bg-teal-50 dark:bg-teal-900/30 rounded-xl">
                   {section.icon}
                 </div>
                 <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">
                   {section.title}
                 </h3>
              </div>
              {expandedSection === section.id ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>
            <AnimatePresence>
              {expandedSection === section.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="p-5 pt-0 text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
                    <div className="mt-4">
                      {section.content}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};
