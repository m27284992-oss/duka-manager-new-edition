import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Smartphone, 
  Trash2, 
  CheckCircle2, 
  ShieldCheck,
  ShieldAlert,
  Server,
  RefreshCw,
  Clock,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { database } from '../database';
import { Employee } from '../database/models';

const EmployeeList = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);

  React.useEffect(() => {
    const subscription = database.get<Employee>('employees').query().observe().subscribe(data => {
      setEmployees(data);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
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
                <p className="text-xs text-slate-400 font-medium">{employee.email} • {employee.contact}</p>
              </div>
            </div>
            <span className="px-2 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 text-[8px] font-black uppercase rounded-lg">
              {employee.role}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 mb-6">
                 {/* permissions is JSON string, need to parse */}
                 {JSON.parse(employee.permissions || '[]').map((perm: string) => (
                   <span key={perm} className="px-3 py-1 bg-slate-50 dark:bg-slate-800 text-slate-500 text-[9px] font-bold rounded-full">
                     {perm}
                   </span>
                 ))}
               </div>
          <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
              <Smartphone className="w-3.5 h-3.5" />
              Connected Devices
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 text-slate-400 hover:text-teal-600 transition-colors">
                <Shield className="w-4 h-4" />
              </button>
              <button 
                onClick={() => database.write(async () => await employee.destroyPermanently())}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const AccountsAndPermissions = () => {
  const { isAdmin } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'employees' | 'devices' | 'permissions'>('employees');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Still mocking devices for now as no device model is defined in schema
  const devices = [
    { id: 'd1', name: "Main POS Tablet", owner: 'Owner', type: 'Main Device', lastSync: 'Online', status: 'Synced' },
  ];

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-100 dark:border-slate-800 text-center">
        <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Access Denied</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">Only the business owner can manage accounts and device permissions.</p>
        <div className="flex gap-4">
           <button 
             onClick={() => window.location.reload()}
             className="px-8 py-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-black text-xs uppercase tracking-[0.2em]"
           >
             Go Back
           </button>
           <button 
             onClick={() => {
               // This will trigger the LockScreen via NavigationManager in App.tsx
               localStorage.removeItem('stockSync_user');
               window.location.reload();
             }}
             className="px-8 py-3 bg-teal-600 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-teal-500/20"
           >
             Sign In as Admin
           </button>
        </div>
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
          <h3 className="text-3xl font-black mb-1">2</h3>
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

              <EmployeeList />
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

      <AddEmployeeModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </div>
  );
};

const AddEmployeeModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { currentShopId } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contact: '',
    role: 'employee' as 'owner' | 'employee',
    password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email && currentShopId) {
      await database.write(async () => {
        await database.get<Employee>('employees').create(employee => {
          employee.uid = Math.random().toString(36).substring(7);
          employee.name = formData.name;
          employee.email = formData.email;
          employee.contact = formData.contact;
          employee.role = formData.role;
          employee.permissions = JSON.stringify(['Sales', 'Products view']);
          employee.shopId = currentShopId;
        });
      });
      onClose();
      setFormData({ name: '', email: '', contact: '', role: 'employee', password: '' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto px-4 py-8 bg-slate-950/60 backdrop-blur-sm flex justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden my-auto"
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">Add New Employee</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-teal-500 transition-all font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <input 
                required
                type="email" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-teal-500 transition-all font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Number</label>
              <input 
                required
                type="tel" 
                value={formData.contact}
                onChange={e => setFormData({...formData, contact: e.target.value})}
                placeholder="e.g. +256 700 000 000"
                className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-teal-500 transition-all font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Temporary Password</label>
              <input 
                required
                type="password" 
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-teal-500 transition-all font-bold text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="p-6 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl py-3.5 font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-teal-500/20 transition-all active:scale-95"
            >
              Create Staff Account
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
