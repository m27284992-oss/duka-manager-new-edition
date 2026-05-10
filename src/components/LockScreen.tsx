import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Fingerprint, ShieldAlert, ChevronRight } from 'lucide-react';

export const LockScreen = ({ onUnlock }: { onUnlock: () => void }) => {
  const { securitySettings, currentShop } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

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

  const handleBiometricAuth = async () => {
    if (securitySettings.biometricsEnabled) {
      // In a real environment, we'd use WebAuthn/Local Authentication API
      // Since we are in a sandboxed iframe, we'll simulate the successful check after some "loading"
      // to demonstrate the integration flow if the device support existed.
      // For now, we'll just allow unlocking if PIN is correct.
      alert('Biometric authentication is restricted in this preview environment. Please use your PIN.');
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
               {securitySettings.biometricsEnabled && (
                 <button 
                  onClick={handleBiometricAuth}
                  className="p-4 text-emerald-500 hover:text-emerald-400 transition-colors"
                 >
                   <Fingerprint className="w-8 h-8" />
                 </button>
               )}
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
