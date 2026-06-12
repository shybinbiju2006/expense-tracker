import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { DEFAULT_CATEGORIES } from '../data';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AddTransactionProps {
  onNavigate: (tab: 'dashboard' | 'history' | 'add' | 'budgets' | 'profile') => void;
}

export const AddTransaction: React.FC<AddTransactionProps> = ({ onNavigate }) => {
  const { addTransaction } = useFinance();
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');
  const [amountStr, setAmountStr] = useState('0.00');
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [transactionTitle, setTransactionTitle] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Filter categories to relevant ones, e.g. omit Income from Category dropdown, let "Other" or custom categories do it.
  const categoriesToRender = DEFAULT_CATEGORIES;

  // Numeric Keypad handlers
  const handleAddDigit = (digit: string) => {
    if (amountStr === '0.00') {
      if (digit === '.') {
        setAmountStr('0.');
      } else {
        setAmountStr(digit);
      }
    } else {
      // Avoid multiple decimals
      if (digit === '.' && amountStr.includes('.')) return;
      
      // Limit to 2 decimal places max
      if (amountStr.includes('.')) {
        const parts = amountStr.split('.');
        if (parts[1].length >= 2) return;
      }

      // Limit total string length so content doesn't break out of box
      if (amountStr.length >= 9) return;

      setAmountStr(prev => prev + digit);
    }
  };

  const handleDeleteDigit = () => {
    if (amountStr.length <= 1) {
      setAmountStr('0.00');
    } else if (amountStr === '0.00') {
      return;
    } else {
      setAmountStr(prev => prev.slice(0, -1));
    }
  };

  const handleSaveTransaction = () => {
    const numericAmount = parseFloat(amountStr);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert('Please enter a valid amount.');
      return;
    }

    // Default title based on category if custom title is not filled
    const finalTitle = transactionTitle.trim() || `${selectedCategory} Payment`;

    // Save to global data store
    addTransaction({
      title: finalTitle,
      amount: numericAmount,
      type: transactionType,
      category: selectedCategory
    });

    // Toggle Modal overlay
    setShowSuccessModal(true);
  };

  const handleDismissAndRedirect = () => {
    setShowSuccessModal(false);
    onNavigate('dashboard');
  };

  // Icon mapping
  const resolveIcon = (iconName: string) => {
    const IconComp = (Icons as any)[iconName] || Icons.CreditCard;
    return <IconComp className="w-5 h-5" />;
  };

  return (
    <div className="flex-1 flex flex-col min-h-[500px] animate-slide-up pb-20">
      {/* Header toolbar */}
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => onNavigate('dashboard')} 
          className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-container hover:bg-surface-bright text-on-surface transition-all active:scale-90"
          aria-label="Close"
        >
          <Icons.X className="w-5 h-5" />
        </button>
        <span className="text-xs uppercase font-extrabold text-on-primary-container tracking-widest text-[#bec6e0]">
          Add Item
        </span>
        <div className="w-10"></div> {/* Balanced spacing */}
      </div>

      {/* Amount Display */}
      <section className="flex flex-col items-center justify-center py-4 mb-4">
        <span className={`text-[11px] font-bold uppercase tracking-widest ${transactionType === 'income' ? 'text-[#4edea3]' : 'text-on-surface-variant'}`}>
          {transactionType === 'expense' ? 'Expense' : 'Income'}
        </span>
        <div className="flex items-baseline mt-1">
          <span className="text-2xl md:text-3xl font-light text-on-surface-variant opacity-60 mr-1">$</span>
          <span className="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface font-sans">
            {amountStr}
          </span>
        </div>
        
        {/* Simple inline field for custom notes / merchant title */}
        <input 
          type="text" 
          value={transactionTitle}
          onChange={(e) => setTransactionTitle(e.target.value)}
          placeholder="Where? (e.g. Starbucks, Taxi...)" 
          className="mt-4 text-center text-sm text-on-surface placeholder:text-on-surface-variant/40 bg-surface-container/30 border border-outline-variant/30 rounded-full px-5 py-2.5 w-full max-w-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-none font-medium"
        />
      </section>

      {/* Toggle Selector Switch */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex p-1 bg-surface-container rounded-full w-full max-w-xs border border-outline-variant/20 shadow-inner">
          <button 
            onClick={() => setTransactionType('expense')}
            className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${transactionType === 'expense' ? 'bg-secondary-container text-on-secondary-container active-tab-glow' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            Expense
          </button>
          <button 
            onClick={() => setTransactionType('income')}
            className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${transactionType === 'income' ? 'bg-secondary-container text-on-secondary-container active-tab-glow' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            Income
          </button>
        </div>
      </div>

      {/* Interactive Horizontal Scroll Category Picker */}
      <div className="mb-6 relative">
        <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-2.5 px-1 font-bold text-left">Category</p>
        <div className="flex overflow-x-auto hide-scrollbar space-x-4 pb-3 snap-x px-1">
          {categoriesToRender.map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <button 
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={`snap-center flex flex-col items-center space-y-1.5 min-w-[72px] transition-all ${isSelected ? 'opacity-100 scale-102' : 'opacity-40 hover:opacity-85'}`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${cat.accentBg} ${cat.color} ${isSelected ? 'border-2 border-tertiary shadow-lg ring-4 ring-tertiary/10 bg-opacity-25' : ''}`}>
                  {resolveIcon(cat.iconName)}
                </div>
                <span className={`text-[11px] font-bold ${isSelected ? 'text-[#4edea3]' : 'text-on-surface-variant'}`}>
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Numerical Keypad Panel */}
      <div className="mt-auto space-y-6">
        <div className="grid grid-cols-3 gap-3 w-full max-w-sm mx-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((btn) => (
            <button 
              key={btn}
              onClick={() => handleAddDigit(btn)}
              className="h-14 flex items-center justify-center text-lg font-bold rounded-2xl glass-card hover:bg-[#2c3a4c] active:scale-95 transition-all text-on-surface border border-outline-variant/30 font-sans"
            >
              {btn}
            </button>
          ))}
          {/* Backspace button */}
          <button 
            onClick={handleDeleteDigit}
            className="h-14 flex items-center justify-center text-lg font-bold rounded-2xl glass-card hover:bg-[#2c3a4c] active:scale-95 transition-all text-[#ffb4ab] border border-outline-variant/30"
            aria-label="Delete last digit"
          >
            <Icons.Delete className="w-5 h-5" />
          </button>
        </div>

        {/* Big gradients Submit Button */}
        <button 
          onClick={handleSaveTransaction}
          className="w-full h-14 bg-gradient-to-r from-tertiary to-on-tertiary-container text-[#002113] font-bold text-sm tracking-wide rounded-full shadow-lg active:scale-[0.98] hover:shadow-tertiary/20 transition-all flex items-center justify-center space-x-2"
        >
          <span>Add Transaction</span>
          <Icons.Plus className="w-4 h-4 stroke-[3]" />
        </button>
      </div>

      {/* Success Modal overlay (Dialog prompt match) */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 bg-[#051424]/85 backdrop-blur-md z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card w-full max-w-sm rounded-2xl p-6 flex flex-col items-center text-center space-y-5 border border-white/10"
            >
              <div className="w-20 h-20 rounded-full bg-[#4edea3]/20 flex items-center justify-center text-[#4edea3]">
                <Icons.CheckCircle2 className="w-11 h-11" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-on-surface">Transaction Added</h2>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Your balance and category budget threshold alerts have been re-calibrated successfully.
                </p>
              </div>
              <button 
                onClick={handleDismissAndRedirect}
                className="w-full py-3.5 bg-surface-bright text-[#d4e4fa] font-bold text-xs tracking-wider uppercase rounded-full hover:bg-opacity-80 active:scale-95 transition-all"
              >
                Dismiss
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
