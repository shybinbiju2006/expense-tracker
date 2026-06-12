import React, { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { DEFAULT_CATEGORIES } from '../data';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const History: React.FC = () => {
  const { transactions, deleteTransaction, security } = useFinance();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Dynamic calculations for Mon-Sun spending chart
  // Let's summarize spending totals across categories to align with a stunning representation
  const weeklyTotal = 1432.50;

  // Let's make an active tooltip reveal state when user taps or hovers on a bar!
  const [activeBar, setActiveBar] = useState<number | null>(null);

  const barData = [
    { label: 'Mon', value: 120, heightPct: 45, color: '#bec6e0' },
    { label: 'Tue', value: 240, heightPct: 75, color: '#bec6e0' },
    { label: 'Wed', value: 310, heightPct: 95, color: '#4edea3' }, // highest colored emerald
    { label: 'Thu', value: 85, heightPct: 30, color: '#bec6e0' },
    { label: 'Fri', value: 180, heightPct: 60, color: '#bec6e0' },
    { label: 'Sat', value: 290, heightPct: 85, color: '#bec6e0' },
    { label: 'Sun', value: 110, heightPct: 40, color: '#bec6e0' }
  ];

  // Map Category Name to correct icon component
  const getCategoryIcon = (categoryName: string) => {
    const category = DEFAULT_CATEGORIES.find(
      c => c.name.toLowerCase() === categoryName.toLowerCase()
    );
    const iconName = category ? category.iconName : 'MoreHorizontal';
    const IconComponent = (Icons as any)[iconName] || Icons.CreditCard;
    return <IconComponent className="w-5 h-5" />;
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

  // Formatting helpers considering Privacy Mode
  const formatVal = (val: number) => {
    if (security.privacyMode) return '••••••';
    return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  };

  const formatValCompact = (val: number) => {
    if (security.privacyMode) return '••••';
    return `$${val}`;
  };

  // Memoized search and category filtering
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Search matching
      const matchesSearch = 
        tx.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.category.toLowerCase().includes(searchTerm.toLowerCase());

      // Category filter matching
      const matchesCat = 
        !selectedCategoryFilter || 
        tx.category.toLowerCase() === selectedCategoryFilter.toLowerCase();

      return matchesSearch && matchesCat;
    });
  }, [transactions, searchTerm, selectedCategoryFilter]);

  // Group transactions by date
  const groupedTransactions = useMemo(() => {
    const groups: { [key: string]: typeof transactions } = {};
    
    filteredTransactions.forEach(tx => {
      let dateKey = tx.date;
      if (tx.date === '2026-06-11') {
        dateKey = 'Today';
      } else if (tx.date === '2026-06-10') {
        dateKey = 'Yesterday';
      } else {
        // Format as readable Month Date e.g. "June 9"
        try {
          const dateObj = new Date(tx.date + 'T00:00:00');
          dateKey = dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        } catch {
          dateKey = tx.date;
        }
      }

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(tx);
    });

    return groups;
  }, [filteredTransactions]);

  return (
    <div className="space-y-6 pb-24 animate-slide-up">
      {/* Search and Filters row */}
      <section className="flex gap-3">
        <div className="flex-1 glass-card flex items-center px-4 py-1.5 rounded-xl border border-outline-variant/30 focus-within:border-primary transition-all shadow-inner">
          <Icons.Search className="w-5 h-5 text-on-surface-variant mr-2" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transactions..." 
            className="bg-transparent border-none focus:outline-none text-sm text-on-surface w-full placeholder-on-surface-variant/50 h-9"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')} 
              className="text-on-surface-variant hover:text-white"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button 
          onClick={() => setShowFilters(!showFilters)}
          className={`glass-card px-4 rounded-xl border border-outline-variant/30 flex items-center justify-center transition-all ${selectedCategoryFilter || showFilters ? 'bg-secondary-container text-primary border-primary' : 'text-primary hover:bg-surface-bright active:scale-95'}`}
          title="Filter by Category"
        >
          <Icons.SlidersHorizontal className="w-5 h-5" />
        </button>
      </section>

      {/* Slide-out Category Filters Tag List */}
      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="glass-card p-4 rounded-xl space-y-2 border border-outline-variant/20 overflow-hidden"
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Filter by Category</span>
              {selectedCategoryFilter && (
                <button 
                  onClick={() => setSelectedCategoryFilter(null)}
                  className="text-[10px] text-on-surface-variant uppercase hover:underline"
                >
                  Clear filter
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_CATEGORIES.map(cat => {
                const isActive = selectedCategoryFilter?.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategoryFilter(isActive ? null : cat.name)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${isActive ? 'bg-secondary-container text-[#bec6e0] ring-1 ring-[#bec6e0]' : 'bg-surface-container-high/40 text-on-surface-variant hover:text-white hover:bg-surface-bright'}`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spending Trends bar chart summary */}
      <section className="glass-card p-5 rounded-2xl border border-outline-variant/20 shadow-xl bg-gradient-to-b from-surface-container-high to-surface-container">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
              Last 7 Days Spending
            </h2>
            <p className="text-2xl font-black text-on-surface">
              {formatVal(weeklyTotal)}
            </p>
          </div>
          <span className="text-tertiary text-xs font-bold bg-tertiary/10 px-3 py-1 rounded-full uppercase tracking-wide">
            +12.5%
          </span>
        </div>

        {/* 7-Day Height Render Grid */}
        <div className="flex justify-between items-end h-32 gap-3 relative pt-4">
          {barData.map((bar, idx) => (
            <div 
              key={bar.label}
              className="flex flex-col items-center flex-1 gap-2 cursor-pointer relative group"
              onClick={() => setActiveBar(activeBar === idx ? null : idx)}
              onTouchStart={() => setActiveBar(idx)}
            >
              {/* Tooltip on Tap/Hover */}
              <div className={`absolute -top-10 left-1/2 -translate-x-1/2 bg-surface-bright text-on-surface text-[10px] py-1 px-1.5 rounded-lg z-20 shadow-md border border-[#bec6e0]/20 transition-opacity duration-200 pointer-events-none whitespace-nowrap ${activeBar === idx ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                {formatValCompact(bar.value)}
              </div>

              {/* Bar Column representation */}
              <div className="w-full bg-secondary-container/30 rounded-t-lg h-24 relative overflow-hidden">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${bar.heightPct}%` }}
                  transition={{ delay: idx * 0.05, duration: 0.6 }}
                  className="w-full rounded-t-lg absolute bottom-0 transition-all duration-300"
                  style={{ backgroundColor: bar.color }}
                ></motion.div>
              </div>

              <span className="text-[10px] text-on-surface-variant font-semibold select-none">{bar.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Date-grouped list block of transactions */}
      <section className="space-y-6">
        {Object.keys(groupedTransactions).length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl border border-outline-variant/10 text-sm text-on-surface-variant">
            <Icons.Layers className="w-8 h-8 mx-auto text-on-surface-variant/30 mb-2" />
            No transactions match your search filter.
          </div>
        ) : (
          Object.keys(groupedTransactions).map((dateKey) => (
            <div key={dateKey} className="space-y-3">
              <h3 className="text-xs font-black text-on-surface-variant uppercase tracking-widest pl-1">
                {dateKey}
              </h3>
              <div className="space-y-3">
                {groupedTransactions[dateKey].map((tx) => (
                  <div 
                    key={tx.id} 
                    className="flex items-center justify-between p-4 glass-card rounded-xl border border-white/5 hover:bg-white/5 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl ${getCategoryBg(tx.category)} ${getCategoryColor(tx.category)} flex items-center justify-center`}>
                        {getCategoryIcon(tx.category)}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-on-surface">
                          {tx.title}
                        </h4>
                        <p className="text-xs text-on-surface-variant mt-0.5">
                          {tx.time} • {tx.category}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className={`text-sm font-bold font-mono ${tx.type === 'expense' ? 'text-on-surface' : 'text-[#4edea3]'}`}>
                          {tx.type === 'expense' ? '-' : '+'}{formatVal(tx.amount)}
                        </p>
                      </div>
                      
                      {/* Swipe-like Quick Delete option */}
                      <button 
                        onClick={() => {
                          if (confirm(`Remove this transaction "${tx.title}" of $${tx.amount}?`)) {
                            deleteTransaction(tx.id);
                          }
                        }}
                        className="p-1 px-2 text-[#ffb4ab]/60 hover:text-[#ffb4ab] rounded-lg hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-opacity active:scale-95"
                        title="Delete record"
                      >
                        <Icons.Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
};
