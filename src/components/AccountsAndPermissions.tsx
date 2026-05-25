import React, { useState, useEffect } from 'react';
import { 
  Users, 
  User,
  UserPlus, 
  ShieldAlert, 
  Trash2, 
  KeyRound,
  X,
  Shield,
  Briefcase,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { database } from '../database';
import { Employee } from '../database/models';

export const AccountsAndPermissions = () => {
  const { currentUser, currentShopId, employees, deleteEmployee, updateEmployee } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPin, setEditingPin] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');

  const handleUpdatePin = async (employee: any) => {
    if (newPin.length >= 4) {
      await updateEmployee(employee.id, { pin: newPin });
      setEditingPin(null);
      setNewPin('');
    } else {
      alert("PIN must be 4 digits");
    }
  };

  const handleDeleteEmployee = async (employee: any) => {
    if (employee.role === 'owner' && employees.filter(e => e.role === 'owner').length === 1) {
      alert("Cannot delete the last owner account.");
      return;
    }
    if (window.confirm(`Are you sure you want to remove ${employee.name}?`)) {
      await deleteEmployee(employee.id);
    }
  };

  const getRoleColor = (role: string) => {
    switch(role) {
      case 'owner': return 'text-purple-600 bg-purple-50 border-purple-200 dark:bg-purple-900/30 dark:border-purple-800 dark:text-purple-400';
      case 'manager': return 'text-teal-600 bg-teal-50 border-teal-200 dark:bg-teal-900/30 dark:border-teal-800 dark:text-teal-400';
      case 'staff': return 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-400';
      default: return 'text-slate-600 bg-slate-50 border-slate-200 dark:bg-slate-900/30 dark:border-slate-800 dark:text-slate-400';
    }
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'owner': return <Shield className="w-5 h-5" />;
      case 'manager': return <Briefcase className="w-5 h-5" />;
      case 'staff': return <UserCheck className="w-5 h-5" />;
      default: return <Users className="w-5 h-5" />;
    }
  };

  // Only Owner can see this management UI functionally, but we still render it.
  const isOwner = currentUser?.role === 'owner';

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-end gap-4">
        {isOwner && (
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 px-6 py-3.5 bg-teal-600 text-white rounded-xl text-xs font-black uppercase tracking-widest active:scale-95 transition-all shadow-lg shadow-teal-500/20"
          >
            <UserPlus className="w-4 h-4" /> Add User
          </button>
        )}
      </div>

      {!isOwner && (
        <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-2xl flex items-center gap-3 border border-red-200 dark:border-red-800">
           <ShieldAlert className="w-6 h-6" />
           <p className="font-bold text-sm">Only Owners can manage users. You have {currentUser?.role} access.</p>
        </div>
      )}

      {isOwner && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map(employee => {
            const roleColor = getRoleColor(employee.role);
            return (
              <div key={employee.id} className="p-6 bg-white dark:bg-[#0c1522] rounded-3xl border border-slate-100 dark:border-slate-800 transition-all flex flex-col justify-between min-h-[200px]">
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${roleColor}`}>
                        {getRoleIcon(employee.role)}
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">{employee.name}</h4>
                        <span className={`inline-block px-2 py-0.5 mt-1 text-[9px] font-black uppercase rounded border ${roleColor}`}>
                          {employee.role}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-bold text-slate-500 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <KeyRound className="w-4 h-4" /> 
                       PIN: {editingPin === employee.id ? (
                         <div className="flex items-center gap-1">
                           <input 
                             type="text"
                             maxLength={4}
                             value={newPin}
                             onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))}
                             className="w-12 bg-slate-100 dark:bg-slate-700 rounded px-1 text-xs outline-none"
                             onKeyDown={e => e.key === 'Enter' && handleUpdatePin(employee)}
                             autoFocus
                           />
                           <button 
                             onClick={() => handleUpdatePin(employee)}
                             className="text-[10px] text-teal-600 dark:text-emerald-500 uppercase tracking-widest hover:underline"
                           >
                             Save
                           </button>
                         </div>
                       ) : '••••'}
                    </div>
                    {editingPin !== employee.id && (
                      <button onClick={() => { setEditingPin(employee.id); setNewPin(''); }} className="text-[10px] text-teal-600 dark:text-emerald-500 uppercase tracking-widest active:opacity-70">Edit</button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end pt-4 border-t border-slate-50 dark:border-slate-800 mt-4">
                  <button 
                    onClick={() => handleDeleteEmployee(employee)}
                    className="p-2 text-slate-400 transition-colors bg-slate-50 dark:bg-slate-800 rounded-xl active:bg-red-50 active:text-red-500 dark:active:bg-red-900/30"
                    title="Remove User"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AddUserModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </div>
  );
};

const AddUserModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { currentShopId, addEmployee } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    role: 'staff',
    pin: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.pin && formData.pin.length >= 4) {
      await addEmployee({
        name: formData.name,
        role: formData.role,
        pin: formData.pin
      });
      onClose();
      setFormData({ name: '', role: 'staff', pin: '' });
    } else {
      alert("Please provide a valid name and a PIN code of at least 4 digits.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto px-4 py-8 bg-slate-950/60 backdrop-blur-sm flex justify-center items-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/30">
          <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">Add New User</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div className="space-y-1">
              <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><User className="w-3 h-3" /> Full Name</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-teal-500 transition-all font-bold text-slate-900 dark:text-white"
                placeholder="e.g. John Doe"
              />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><Shield className="w-3 h-3" /> System Role</label>
              <select 
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-teal-500 transition-all font-bold text-slate-900 dark:text-white"
              >
                <option value="owner">Owner (Full Permissions)</option>
                <option value="manager">Manager (Manage, No Deletes)</option>
                <option value="staff">Staff (Daily Tasks Only)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"><KeyRound className="w-3 h-3" /> 4-Digit Login PIN</label>
              <input 
                required
                type="text" 
                maxLength={4}
                value={formData.pin}
                onChange={e => setFormData({...formData, pin: e.target.value.replace(/\D/g, '')})}
                className="w-full bg-slate-50 dark:bg-slate-800 px-4 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-teal-500 transition-all font-bold text-slate-900 dark:text-white"
                placeholder="••••"
              />
            </div>
          </div>
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30">
            <button 
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl py-3.5 font-black uppercase tracking-widest text-[10px] shadow-xl shadow-teal-500/20 transition-all active:scale-95"
            >
              Add User
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
