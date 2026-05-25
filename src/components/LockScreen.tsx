import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Fingerprint, ShieldAlert, ChevronRight, RefreshCw, X, Shield, Briefcase, UserCheck } from 'lucide-react';
import { database } from '../database';
import { Employee } from '../database/models';

export const LockScreen = ({ onUnlock, onClose }: { onUnlock: () => void, onClose?: () => void }) => {
  const { currentShop, setCurrentUser, setCurrentShopId, employees, signOut } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  const displayEmployees = employees && employees.length > 0 ? employees : [
    { id: 'owner-default', name: 'Owner', role: 'owner', pin: '0000', status: 'Active', devices: 1, permissions: ['all'] }
  ];

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + digit);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    if (selectedUser && pin.length === 4) {
      const userPin = selectedUser.pin;

      if (pin === userPin) {
        // Unlock
        setCurrentUser({
          id: selectedUser.id,
          name: selectedUser.name,
          role: selectedUser.role as any
        });
        if (selectedUser.role !== 'owner' && selectedUser.branchId) {
          setCurrentShopId(selectedUser.branchId);
        }
        onUnlock();
      } else {
        setError(true);
        setTimeout(() => {
          setError(false);
          setPin('');
        }, 1000);
      }
    }
  }, [pin, selectedUser, onUnlock, setCurrentUser, setCurrentShopId]);

  if (isInitializing) return null;

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'owner': return <Shield className="w-5 h-5" />;
      case 'manager': return <Briefcase className="w-5 h-5" />;
      case 'staff': return <UserCheck className="w-5 h-5" />;
      default: return <Lock className="w-5 h-5" />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] bg-slate-900 flex flex-col items-center justify-center p-6"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05)_0%,transparent_70%)] pointer-events-none" />
      
      <div className="w-full max-w-sm space-y-12 text-center relative z-10">
        {onClose && (
          <button 
            onClick={onClose}
            className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[10px] font-black text-slate-500 hover:text-teal-500 uppercase tracking-[0.2em] transition-all bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800"
          >
            <X className="w-3 h-3" /> Dismiss Lock
          </button>
        )}
        
        <div className="space-y-4">
          <div className="w-20 h-20 bg-teal-500/10 rounded-3xl flex items-center justify-center mx-auto border border-teal-500/20 shadow-[0_0_50px_rgba(20,184,166,0.1)]">
            {selectedUser ? getRoleIcon(selectedUser.role) : <Lock className="w-8 h-8 text-teal-500" />}
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-white tracking-tight">
              {selectedUser ? selectedUser.name : currentShop?.shopName || 'Dduka Manager'}
            </h1>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
              {selectedUser ? selectedUser.role : 'Select User to Login'}
            </p>
          </div>
        </div>

        {!selectedUser && (
          <div className="space-y-3 max-h-[40vh] overflow-y-auto custom-scrollbar">
            {displayEmployees.map(emp => (
              <button
                key={emp.id}
                onClick={() => setSelectedUser(emp)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center gap-4 transition-all active:scale-95 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-teal-500">
                  {getRoleIcon(emp.role)}
                </div>
                <div>
                  <h3 className="font-bold text-white leading-tight">{emp.name}</h3>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{emp.role}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {selectedUser && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="flex justify-center gap-4">
              {[0, 1, 2, 3].map((i) => (
                <motion.div 
                  key={i}
                  animate={error ? { x: [0, -5, 5, -5, 5, 0] } : {}}
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                    pin.length > i 
                      ? 'bg-teal-500 border-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.5)]' 
                      : error ? 'border-rose-500' : 'border-slate-700'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                <button
                  key={digit}
                  onClick={() => handlePinInput(digit.toString())}
                  className="w-full h-16 rounded-2xl bg-white/5 text-white text-2xl font-black transition-all active:scale-90 flex items-center justify-center border border-white/5"
                >
                  {digit}
                </button>
              ))}
              <button
                onClick={() => {
                  setSelectedUser(null);
                  setPin('');
                }}
                className="w-full h-16 rounded-2xl text-slate-500 transition-all active:scale-90 flex items-center justify-center text-sm font-black uppercase tracking-widest"
              >
                BACK
              </button>
              <button
                onClick={() => handlePinInput('0')}
                className="w-full h-16 rounded-2xl bg-white/5 text-white text-2xl font-black transition-all active:scale-90 flex items-center justify-center border border-white/5"
              >
                0
              </button>
              <button
                onClick={handleDelete}
                className="w-full h-16 rounded-2xl text-slate-500 transition-all active:scale-90 flex items-center justify-center text-sm font-black uppercase tracking-widest"
              >
                DEL
              </button>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 text-rose-500"
          >
            <ShieldAlert className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Invalid PIN - Access Denied</span>
          </motion.div>
        )}

        <div className="pt-8 space-y-4">
           <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Authorized Access Only</p>
           <button 
             onClick={signOut}
             className="text-[10px] font-bold text-teal-500 hover:text-teal-400 uppercase tracking-widest flex items-center gap-2 mx-auto transition-colors"
           >
             <RefreshCw className="w-3 h-3" /> Switch Account
           </button>
        </div>
      </div>
    </motion.div>
  );
};

