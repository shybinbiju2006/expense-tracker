import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { DEFAULT_CATEGORIES } from '../data';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Budgets: React.FC = () => {
  const { transactions, budgets, updateBudget, security } = useFinance();
  
  // Interactive Limit Changer states
  const [editingBudget, setEditingBudget] = useState<{ category: string; limit: number } | null>(null);
  const [newLimitVal, setNewLimitVal] = useState('');

  // Let's compute spent totals dynamically from user actions.
  // To match screenshots exactly on start, we use the original spent value as a baseline offset, 
  // and accumulate any newly created expenses into those categories.
  const baseCategorySpent: { [key: string]: number } = {
    'Food': 450,
    'Shopping': 820,
    'Travel': 380,
    'Entertainment': 120,
    'Bills': 95,
    'Health': 0,
    'Other': 0
  };

  // Find newly added expenses by checking if ID is not a seed transaction
  const seedIds = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10'];
  const newExpenses = transactions.filter(tx => tx.type === 'expense' && !seedIds.includes(tx.id));

  // Build reactive spent map
  const spentMap = { ...baseCategorySpent };
  newExpenses.forEach(tx => {
    // Normalise category name matching
    let catName = tx.category;
    // Map Entertainment / Subscriptions
    if (catName.toLowerCase() === 'entertainment') {
      spentMap['Entertainment'] = (spentMap['Entertainment'] || 0) + tx.amount;
    } else if (spentMap[catName] !== undefined) {
      spentMap[catName] = spentMap[catName] + tx.amount;
    } else {
      spentMap['Other'] = (spentMap['Other'] || 0) + tx.amount;
    }
  });

  // Calculate total spent overall
  const totalSpent = Object.values(spentMap).reduce((sum, val) => sum + val, 0);

  // SVG circular segments calculation
  // Radius is 38. Circumference is 2 * Math.PI * 38 = 238.76
  const circ = 238.76;
  const foodSpent = spentMap['Food'] || 0;
  const travelSpent = spentMap['Travel'] || 0;
  const shoppingSpent = spentMap['Shopping'] || 0;
  const otherSpent = totalSpent - foodSpent - travelSpent - shoppingSpent;

  const foodRatio = foodSpent / totalSpent || 0;
  const travelRatio = travelSpent / totalSpent || 0;
  const shoppingRatio = shoppingSpent / totalSpent || 0;

  // Pie offset tracking
  const foodOffset = circ * (1 - foodRatio);
  const travelOffset = circ * (1 - (foodRatio + travelRatio));
  const shoppingOffset = circ * (1 - (foodRatio + travelRatio + shoppingRatio));

  const handleOpenLimitEditor = (category: string, currentLimit: number) => {
    setEditingBudget({ category, limit: currentLimit });
    setNewLimitVal(currentLimit.toString());
  };

  const handleSaveLimit = () => {
    const rawNum = parseFloat(newLimitVal);
    if (!editingBudget || isNaN(rawNum) || rawNum <= 0) {
      alert('Please write a valid limit amount.');
      return;
    }
    updateBudget(editingBudget.category, rawNum);
    setEditingBudget(null);
  };

  const getCategoryColor = (categoryName: string) => {
    const category = DEFAULT_CATEGORIES.find(
      c => c.name.toLowerCase() === categoryName.toLowerCase()
    );
    return category ? category.color : 'text-gray-400';
  };

  const getCategoryBg = (categoryName: string) => {
    const category = DEFAULT_CATEGORIES.find(
      c => c.name.toLowerCase() === categoryName.toLowerCase()
    );
    return category ? category.accentBg : 'bg-gray-400/10';
  };

  const formatVal = (val: number) => {
    if (security.privacyMode) return '••••';
    return `$${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  };

  return (
    <div className="space-y-6 pb-24 animate-slide-up">
      {/* Budget overview arc section */}
      <section className="flex flex-col items-center">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold text-on-surface mb-0.5">Budget Analysis</h1>
          <p className="text-xs text-on-surface-variant font-medium uppercase tracking-wide">
            Monthly Spending: June
          </p>
        </div>

        {/* Custom Pie Chart representation using SVG vectors */}
        <div className="relative w-52 h-52 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            {/* Base Background outline circle */}
            <circle 
              cx="50" 
              cy="50" 
              fill="transparent" 
              r="38" 
              stroke="#1c2b3c" 
              strokeWidth="10"
            />
            {/* Shopping Segment (Primary '#bec6e0') */}
            <circle 
              cx="50" 
              cy="50" 
              fill="transparent" 
              r="38" 
              stroke="#bec6e0" 
              strokeWidth="10"
              strokeDasharray={circ}
              strokeDashoffset={shoppingOffset}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
            {/* Travel Segment (Secondary '#bcc7de') */}
            <circle 
              cx="50" 
              cy="50" 
              fill="transparent" 
              r="38" 
              stroke="#bcc7de" 
              strokeWidth="10"
              strokeDasharray={circ}
              strokeDashoffset={travelOffset}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
            {/* Food Segment (Emerald '#4edea3') */}
            <circle 
              cx="50" 
              cy="50" 
              fill="transparent" 
              r="38" 
              stroke="#4edea3" 
              strokeWidth="10"
              strokeDasharray={circ}
              strokeDashoffset={foodOffset}
              strokeLinecap="round"
              className="transition-all duration-1000 animate-pulse-slow"
            />
          </svg>
          
          <div className="absolute flex flex-col items-center text-center">
            <span className="text-3xl font-black text-on-surface">
              {formatVal(totalSpent)}
            </span>
            <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">
              Total Spent
            </span>
          </div>
        </div>

        {/* Legend pills below vector */}
        <div className="flex flex-wrap justify-center gap-4 mt-6">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#4edea3]"></div>
            <span className="text-xs text-on-surface-variant font-semibold">Food</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#bcc7de]"></div>
            <span className="text-xs text-on-surface-variant font-semibold">Travel</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#bec6e0]"></div>
            <span className="text-xs text-on-surface-variant font-semibold">Shopping</span>
          </div>
        </div>
      </section>

      {/* Categories thresholds list section */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-base font-bold text-on-surface">Category Spending</h2>
          <button 
            onClick={() => handleOpenLimitEditor('Food', budgets.find(b => b.category === 'Food')?.limit || 600)}
            className="text-xs font-black text-[#bec6e0] tracking-wider uppercase hover:underline"
          >
            SET LIMITS
          </button>
        </div>

        {/* Progress Card elements */}
        <div className="space-y-3">
          {budgets.map((b) => {
            const spent = spentMap[b.category] || 0;
            const limit = b.limit;
            const pct = Math.round((spent / limit) * 100);
            const isOverLimit = spent > limit;
            
            // Map Lucide icons correctly
            const resolveCategoryIcon = (category: string) => {
              switch (category.toLowerCase()) {
                case 'food': return <Icons.Utensils className="w-5 h-5" />;
                case 'shopping': return <Icons.ShoppingBag className="w-5 h-5" />;
                case 'travel': return <Icons.Plane className="w-5 h-5" />;
                case 'entertainment': return <Icons.Tv className="w-5 h-5" />;
                case 'bills': return <Icons.Receipt className="w-5 h-5" />;
                case 'health': return <Icons.HeartPulse className="w-5 h-5" />;
                default: return <Icons.CreditCard className="w-5 h-5" />;
              }
            };

            return (
              <div 
                key={b.category} 
                className={`glass-card p-5 rounded-2xl transition-all duration-300 relative overflow-hidden group ${isOverLimit ? 'border-[#ffb4ab]/40 shadow-lg' : ''}`}
              >
                <div className="flex justify-between items-start mb-3 z-10 relative">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${isOverLimit ? 'bg-[#ffb4ab]/10 text-[#ffb4ab] alert-glow' : getCategoryBg(b.category) + ' ' + getCategoryColor(b.category)}`}>
                      {resolveCategoryIcon(b.category)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-on-surface uppercase tracking-wide">{b.category}</h3>
                      <p className={`text-xs mt-0.5 ${isOverLimit ? 'text-[#ffb4ab] font-bold' : 'text-on-surface-variant'}`}>
                        {formatVal(spent)} of {formatVal(limit)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 select-none">
                    <button 
                      onClick={() => handleOpenLimitEditor(b.category, limit)}
                      className="text-[10px] text-on-surface-variant hover:text-white px-2 py-0.5 bg-surface-container bg-opacity-40 rounded border border-outline-variant/20 hover:border-primary/40 active:scale-95 transition-opacity"
                    >
                      Change Limit
                    </button>
                    {isOverLimit ? (
                      <div className="flex items-center gap-1 mt-1 font-extrabold text-[10px] px-2.5 py-1 bg-[#ffb4ab]/10 text-[#ffb4ab] rounded-full uppercase tracking-wider">
                        <span>Over Limit</span>
                        <Icons.AlertTriangle className="w-3.5 h-3.5" />
                      </div>
                    ) : (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${pct >= 90 ? 'bg-amber-400/10 text-amber-400' : 'bg-surface-bright/30 text-on-surface-variant'} uppercase tracking-wider`}>
                        {pct}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress fill bar */}
                <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden z-10 relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(pct, 100)}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${isOverLimit ? 'bg-[#ffb4ab]' : pct >= 90 ? 'bg-amber-400' : 'bg-[#4edea3] progress-bar-glow'}`}
                  ></motion.div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Action modal for changing spending target thresholds */}
      <AnimatePresence>
        {editingBudget && (
          <div className="fixed inset-0 bg-[#051424]/85 backdrop-blur-md z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-sm rounded-2xl p-6 flex flex-col space-y-4 border border-white/10"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-base font-extrabold text-on-surface flex items-center gap-1.5 uppercase tracking-wide">
                  <Icons.Target className="w-5 h-5 text-primary" /> Setup Budget Limit
                </h3>
                <button onClick={() => setEditingBudget(null)} className="text-on-surface-variant hover:text-white">
                  <Icons.X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Category Selected</span>
                <p className="text-sm font-bold text-primary bg-surface-container/40 p-2.5 rounded-xl border border-outline-variant/20 block font-mono">
                  {editingBudget.category}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">New Limit ($ Target)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-semibold select-none">$</span>
                  <input 
                    type="number"
                    value={newLimitVal}
                    onChange={(e) => setNewLimitVal(e.target.value)}
                    className="w-full py-3 pl-8 pr-4 bg-surface-container rounded-xl text-sm font-semibold text-on-surface border border-outline-variant/20 focus:outline-none focus:ring-1 focus:ring-[#bec6e0] font-sans"
                    placeholder="Enter limit amount"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={() => setEditingBudget(null)} 
                  className="py-3 bg-surface-bright text-xs font-semibold text-on-surface rounded-full active:scale-95 transition-all text-center"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveLimit} 
                  className="py-3 bg-[#4edea3] text-[#003824] text-xs font-semibold rounded-full hover:bg-opacity-80 active:scale-95 transition-all text-center"
                >
                  Apply Limit
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
