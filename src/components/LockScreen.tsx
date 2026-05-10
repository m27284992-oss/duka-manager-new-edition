import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Fingerprint, ShieldAlert, ChevronRight, RefreshCw, X } from 'lucide-react';

export const LockScreen = ({ onUnlock, onClose }: { onUnlock: () => void, onClose?: () => void }) => {
  const { securitySettings, currentShop, user, adminSignIn } = useApp();
  const [pin, setPin] = useState('');
  const [password, setPassword] = useState('');
  const [view, setView] = useState<'login' | 'pin'>(user ? 'pin' : 'login');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const success = await adminSignIn(password);
    if (success) {
      if (securitySettings.pin) {
        setView('pin');
        setLoading(false);
      } else {
        onUnlock();
      }
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
      setLoading(false);
    }
  };

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + digit);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    if (pin.length === 4) {
      if (pin === securitySettings.pin) {
        onUnlock();
      } else {
        setError(true);
        setTimeout(() => {
          setError(false);
          setPin('');
        }, 1000);
      }
    }
  }, [pin, securitySettings.pin, onUnlock]);

  if (view === 'login') {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] bg-slate-950 flex flex-col items-center justify-center p-6"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.1)_0%,transparent_70%)] pointer-events-none" />
        
        <div className="w-full max-w-sm space-y-8 relative z-10">
          {onClose && (
            <button 
              onClick={onClose}
              className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[10px] font-black text-slate-500 hover:text-teal-500 uppercase tracking-[0.2em] transition-all bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800"
            >
              <X className="w-3 h-3" /> Dismiss & View Mode
            </button>
          )}
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-teal-500/10 rounded-3xl flex items-center justify-center mx-auto border border-teal-500/20">
              <ShieldAlert className="w-8 h-8 text-teal-500" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-white tracking-tight uppercase">Admin Access</h1>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Authorized Personnel Only</p>
            </div>
          </div>

          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Admin Password</label>
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoFocus
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all font-sans"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-500 text-white rounded-2xl py-4 font-black uppercase tracking-widest text-[10px] shadow-xl shadow-teal-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>Sign In to Terminal <ChevronRight className="w-4 h-4" /></>
              )}
            </button>
            
            {error && (
              <p className="text-rose-500 text-[10px] font-black text-center uppercase tracking-widest">Invalid Admin Credentials</p>
            )}
          </form>

          {!securitySettings.adminPassword && (
            <p className="text-center text-[10px] text-slate-600 font-medium">Default password: <span className="text-teal-500">admin123</span></p>
          )}
        </div>
      </motion.div>
    );
  }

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
          <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
            <Lock className="w-8 h-8 text-emerald-500" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-white tracking-tight">{currentShop?.shopName || 'StockSync'}</h1>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Secure Terminal Locked</p>
          </div>
        </div>

        <div className="space-y-8">
          <div className="flex justify-center gap-4">
            {[0, 1, 2, 3].map((i) => (
              <motion.div 
                key={i}
                animate={error ? { x: [0, -5, 5, -5, 5, 0] } : {}}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                  pin.length > i 
                    ? 'bg-emerald-500 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' 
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
                className="w-full h-16 rounded-2xl bg-white/5 hover:bg-white/10 text-white text-2xl font-black transition-all active:scale-90 flex items-center justify-center border border-white/5"
              >
                {digit}
              </button>
            ))}
            <div className="flex items-center justify-center">
               {/* Biometrics placeholder */}
            </div>
            <button
              onClick={() => handlePinInput('0')}
              className="w-full h-16 rounded-2xl bg-white/5 hover:bg-white/10 text-white text-2xl font-black transition-all active:scale-90 flex items-center justify-center border border-white/5"
            >
              0
            </button>
            <button
              onClick={handleDelete}
              className="w-full h-16 rounded-2xl text-slate-500 hover:text-white transition-all active:scale-90 flex items-center justify-center text-sm font-black uppercase tracking-widest"
            >
              DEL
            </button>
          </div>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 text-rose-500"
          >
            <ShieldAlert className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Authentication Failed</span>
          </motion.div>
        )}

        <div className="pt-8">
           <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Authorized Access Only</p>
        </div>
      </div>
    </motion.div>
  );
};
