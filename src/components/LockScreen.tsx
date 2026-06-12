import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const LockScreen: React.FC = () => {
  const { security, setIsAppLocked } = useFinance();
  const [pin, setPin] = useState('');
  const [errorShake, setErrorShake] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);

  // Set maximum code length to 4 digits
  const maxDigits = 4;

  const handleKeyPress = (num: string) => {
    if (pin.length < maxDigits) {
      const newPin = pin + num;
      setPin(newPin);
      
      // Auto submit when 4 digits are completed
      if (newPin.length === maxDigits) {
        verifyPin(newPin);
      }
    }
  };

  const handleDelete = () => {
    if (pin.length > 0) {
      setPin(prev => prev.slice(0, -1));
    }
  };

  const verifyPin = (enteredPin: string) => {
    if (enteredPin === security.passcode) {
      // Correct! Transition unlocked
      setTimeout(() => {
        setIsAppLocked(false);
      }, 150);
    } else {
      // Wrong passcode shake and empty
      setTimeout(() => {
        setErrorShake(true);
        // Clear passcode after shaking
        setTimeout(() => {
          setErrorShake(false);
          setPin('');
        }, 500);
      }, 100);
    }
  };

  // Simulate Face ID Scanning if triggered
  const handleTriggerBiometrics = () => {
    if (!security.biometricEnabled) {
      // Show help hint on feedback
      alert('Biometric Unlock is not set up. Please enable it in Settings > Security & Privacy.');
      return;
    }
    
    setIsScanning(true);
    // 1.5 seconds simulated scan action
    setTimeout(() => {
      setIsScanning(false);
      setScanSuccess(true);
      setTimeout(() => {
        setIsAppLocked(false);
      }, 300);
    }, 1500);
  };

  // Auto trigger biometric scan on mount if enabled
  useEffect(() => {
    if (security.biometricEnabled) {
      handleTriggerBiometrics();
    }
  }, []);

  return (
    <div className="fixed inset-0 bg-[#051424] z-[999] flex items-center justify-center p-6 select-none animate-slide-up">
      {/* Back glow decoration */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 bg-[#bec6e0]/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="w-full max-w-sm flex flex-col items-center justify-between h-full max-h-[720px] py-8 relative">
        
        {/* Header Branding */}
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Icons.Layers className="w-6 h-6 text-[#bec6e0]" />
            <h1 className="text-2xl font-black text-primary tracking-tight font-sans">Spendly</h1>
          </div>
          <p className="text-[10px] text-on-surface-variant font-bold tracking-widest uppercase">
            Secured Vault System
          </p>
        </div>

        {/* Dynamic Scan Scan Overlay / Shield Display */}
        <div className="flex-1 flex flex-col items-center justify-center my-6 space-y-6">
          <AnimatePresence mode="wait">
            {isScanning ? (
              <motion.div 
                key="scanning"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex flex-col items-center space-y-4"
              >
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-primary/10 border-2 border-primary/40 flex items-center justify-center text-primary relative overflow-hidden">
                    <Icons.ScanFace className="w-12 h-12 animate-pulse" />
                    {/* Glowing scanning laser line */}
                    <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#4edea3] to-transparent top-1/2 animate-bounce"></div>
                  </div>
                </div>
                <p className="text-xs text-on-surface-variant animate-pulse font-medium">Scanning Face ID...</p>
              </motion.div>
            ) : scanSuccess ? (
              <motion.div 
                key="scansuccess"
                className="flex flex-col items-center space-y-4"
              >
                <div className="w-24 h-24 rounded-full bg-[#4edea3]/20 border-2 border-[#4edea3] flex items-center justify-center text-[#4edea3]">
                  <Icons.Check className="w-12 h-12" />
                </div>
                <p className="text-xs text-[#4edea3] font-bold">Identity Verified</p>
              </motion.div>
            ) : (
              <motion.div 
                key="normal"
                className="flex flex-col items-center space-y-6"
              >
                {/* Shield Icon container */}
                <div className={`w-20 h-20 rounded-full flex items-center justify-center border transition-all duration-300 ${
                  errorShake ? 'bg-red-400/10 border-red-400 text-red-400' : 'bg-surface-container-high border-outline-variant/30 text-primary'
                } ${errorShake ? 'animate-bounce' : ''}`}>
                  {errorShake ? <Icons.LockKeyholeIcon className="w-10 h-10" /> : <Icons.Lock className="w-9 h-9" />}
                </div>

                <div className="space-y-3 text-center">
                  <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider">
                    {errorShake ? 'Incorrect Passcode' : 'Enter passcode'}
                  </h3>
                  
                  {/* Visual DOT circles for Pin verification */}
                  <div className={`flex justify-center gap-4 ${errorShake ? 'animate-shake' : ''}`}>
                    {[0, 1, 2, 3].map((idx) => {
                      const isActive = pin.length > idx;
                      return (
                        <div 
                          key={idx}
                          className={`w-4.5 h-4.5 rounded-full transition-all duration-200 border ${
                            isActive 
                              ? 'bg-[#4edea3] border-[#4edea3] scale-110 shadow-[0_0_10px_rgba(78,222,163,0.4)]' 
                              : 'bg-transparent border-outline-variant'
                          }`}
                        ></div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tactile Keypad */}
        <div className="w-full space-y-4">
          <div className="grid grid-cols-3 gap-3 w-full max-w-[280px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                onClick={() => handleKeyPress(digit)}
                disabled={isScanning || scanSuccess}
                className="h-14 flex items-center justify-center text-lg font-bold rounded-full glass-card hover:bg-surface-bright/50 active:scale-95 transition-all text-on-surface border border-outline-variant/20 font-sans"
              >
                {digit}
              </button>
            ))}

            {/* Simulated Biometrics Icon Switcher */}
            <button
              onClick={handleTriggerBiometrics}
              disabled={isScanning || scanSuccess}
              className={`h-11 w-11 shrink-0 m-auto flex items-center justify-center rounded-full transition-all ${
                security.biometricEnabled ? 'text-tertiary bg-tertiary/10 hover:bg-tertiary/20' : 'text-on-surface-variant/40'
              }`}
              title="Unlock using Biometrics"
            >
              <Icons.ScanFace className="w-6 h-6 stroke-[2]" />
            </button>

            {/* Zero Key */}
            <button
              onClick={() => handleKeyPress('0')}
              disabled={isScanning || scanSuccess}
              className="h-14 flex items-center justify-center text-lg font-bold rounded-full glass-card hover:bg-surface-bright/50 active:scale-95 transition-all text-on-surface border border-outline-variant/20 font-sans"
            >
              0
            </button>

            {/* Backspace Key */}
            <button
              onClick={handleDelete}
              disabled={isScanning || scanSuccess}
              className="h-14 flex items-center justify-center rounded-full text-on-surface-variant hover:text-white hover:bg-surface-bright/20 transition-all font-sans"
              aria-label="Delete last digit"
            >
              <Icons.Delete className="w-5 h-5 mx-auto" />
            </button>
          </div>

          <p className="text-center text-[10px] text-on-surface-variant/50 uppercase tracking-widest leading-relaxed">
            Vault features local sandbox encryption<br />
            Passcode Default is <b className="text-[#bec6e0] font-mono">1234</b>
          </p>
        </div>

      </div>
    </div>
  );
};
