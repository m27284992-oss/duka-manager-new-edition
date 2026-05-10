import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Smartphone, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ChevronRight,
  ShieldCheck,
  ShieldAlert,
  Server
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';

export const AccountsAndPermissions = () => {
  const { isAdmin } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'employees' | 'devices' | 'permissions'>('employees');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Mock data for now, will connect to WatermelonDB models later
  const employees = [
    { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Staff', permissions: ['Sales', 'Stock view'], status: 'Active', devices: 1 },
    { id: '2', name: 'Sarah Smith', email: 'sarah@example.com', role: 'Manager', permissions: ['Sales', 'Stock edit', 'Reports'], status: 'Active', devices: 1 },
  ];

  const devices = [
    { id: 'd1', name: "John's Samsung S21", owner: 'John Doe', type: 'Employee Device', lastSync: '10 mins ago', status: 'Synced' },
    { id: 'd2', name: "Sarah's iPhone 13", owner: 'Sarah Smith', type: 'Employee Device', lastSync: '2 hours ago', status: 'Pending' },
    { id: 'd3', name: "Main POS Tablet", owner: 'Owner', type: 'Main Device', lastSync: 'Online', status: 'Synced' },
  ];

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-100 dark:border-slate-800 text-center">
        <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Access Denied</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">Only the business owner can manage accounts and device permissions.</p>
        <button className="px-8 py-3 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em]">Contact Admin</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 bg-teal-600 rounded-3xl text-white shadow-xl shadow-teal-600/20">
          <div className="flex items-center justify-between mb-4">
            <Users className="w-8 h-8 opacity-40" />
            <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">Team</span>
          </div>
          <h3 className="text-3xl font-black mb-1">{employees.length + 1}</h3>
          <p className="text-teal-100 text-[10px] font-bold uppercase tracking-wider">Total Active Users</p>
        </div>
        <div className="p-6 bg-slate-900 dark:bg-[#1a2c44] rounded-3xl text-white">
          <div className="flex items-center justify-between mb-4">
            <Smartphone className="w-8 h-8 opacity-40" />
            <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">Network</span>
          </div>
          <h3 className="text-3xl font-black mb-1">{devices.length}</h3>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Authorized Devices</p>
        </div>
        <div className="p-6 bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <Server className="w-8 h-8 text-teal-600" />
            <span className="px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-600 rounded-full text-[10px] font-black uppercase tracking-widest">Hub</span>
          </div>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-1">Owner</h3>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Current Device Mode</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 bg-slate-100/50 dark:bg-slate-800/50 rounded-2xl w-fit">
        {[
          { id: 'employees', label: 'Employees', icon: Users },
          { id: 'devices', label: 'Devices', icon: Smartphone },
          { id: 'permissions', label: 'Roles', icon: Shield },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeSubTab === tab.id 
              ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="space-y-4"
        >
          {activeSubTab === 'employees' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Staff Directory</h3>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-700 active:scale-95 transition-all"
                >
                  <UserPlus className="w-4 h-4" /> Add Employee
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {employees.map(employee => (
                  <div key={employee.id} className="p-6 bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-100 dark:border-slate-800 hover:shadow-xl transition-all group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
                          <span className="text-xl font-black text-slate-400 group-hover:text-teal-600 transition-colors">
                            {employee.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">{employee.name}</h4>
                          <p className="text-xs text-slate-400 font-medium">{employee.email}</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 text-[8px] font-black uppercase rounded-lg">
                        {employee.role}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {employee.permissions.map(perm => (
                        <span key={perm} className="px-3 py-1 bg-slate-50 dark:bg-slate-800 text-slate-500 text-[9px] font-bold rounded-full">
                          {perm}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                        <Smartphone className="w-3.5 h-3.5" />
                        {employee.devices} Connected Device
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-slate-400 hover:text-teal-600 transition-colors">
                          <Shield className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'devices' && (
            <div className="bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Device Name</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Assigned To</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Last Sync</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                  {devices.map(device => (
                    <tr key={device.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Smartphone className={`w-5 h-5 ${device.type === 'Main Device' ? 'text-teal-600' : 'text-slate-400'}`} />
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{device.name}</p>
                            <p className="text-[10px] font-medium text-slate-400">{device.type}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-tighter bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                          {device.owner}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 text-[10px] font-medium text-slate-400">
                          <Clock className="w-3 h-3" />
                          {device.lastSync}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          device.status === 'Synced' 
                          ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' 
                          : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600'
                        }`}>
                          {device.status === 'Synced' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                          {device.status}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="p-6 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">P2P LAN Sync Enabled</h4>
                    <p className="text-[10px] font-medium text-slate-400">Employees can push sales over Local Network (Offline)</p>
                  </div>
                </div>
                <button className="text-[10px] font-black text-teal-600 uppercase tracking-widest hover:underline">Configure Network</button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
