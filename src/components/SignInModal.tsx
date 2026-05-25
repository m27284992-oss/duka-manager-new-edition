import React from 'react';
import { motion } from 'motion/react';
import { X, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SignInModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const { signIn, setIsOfflineMode } = useApp();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Sign In / Create Account</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Sign in or create a new account with your Google account to sync your data across devices.
          </p>
          <button 
            onClick={() => {
              signIn();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white py-4 rounded-xl font-bold text-sm border border-slate-200 dark:border-slate-700 shadow-sm transition-all active:scale-95"
          >
            <LogIn className="w-5 h-5" />
            Continue with Google
          </button>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            <span className="flex-shrink mx-4 text-slate-400 dark:text-slate-600 text-[10px] font-bold uppercase tracking-widest">or</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          </div>

          <button 
            id="continue-offline-btn"
            onClick={() => {
              setIsOfflineMode(true);
              onClose();
            }}
            className="w-full flex items-center justify-center gap-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300 py-3 rounded-xl font-black text-xs border border-transparent transition-all active:scale-95 uppercase tracking-widest"
          >
            Continue Offline
          </button>
        </div>
      </motion.div>
    </div>
  );
};
