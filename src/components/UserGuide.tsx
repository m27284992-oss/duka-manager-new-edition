import React from 'react';
import { Book } from 'lucide-react';

export const UserGuide = () => (
  <div className="p-6 bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-100 dark:border-slate-800">
    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-4 flex items-center gap-3">
      <Book className="w-8 h-8 text-teal-600" />
      User Guide
    </h2>
    <div className="space-y-4 text-slate-600 dark:text-slate-300">
      <h3 className="text-lg font-bold">1. Inventory Management</h3>
      <p>Manage your stock items, categories, and set reorder levels efficiently.</p>
      
      <h3 className="text-lg font-bold">2. Sales & Orders</h3>
      <p>Record sales locally, even without internet, and sync later.</p>
      
      <h3 className="text-lg font-bold">3. P2P Sync</h3>
      <p>Employees can push sales data directly to the Owner device over local Wi-Fi.</p>

      <h3 className="text-lg font-bold">4. Cloud Sync</h3>
      <p>Owner device can perform manual or auto cloud backups when connected to the internet.</p>
    </div>
  </div>
);
