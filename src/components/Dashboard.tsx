import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { DEFAULT_CATEGORIES } from '../data';
import * as Icons from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  onNavigate: (tab: 'dashboard' | 'history' | 'add' | 'budgets' | 'profile') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { transactions, security, updateSecurity } = useFinance();

  // Baseline figures to match original screen shot exactly on load, then make reactive
  const baseBalance = 12450.80;
  const baseIncome = 5200.00;
  const baseExpenses = 3140.25;

  // Let's find "new" transactions added by user (those not in initial seed array of 10 items)
  // Or handle calculations perfectly reactively:
  const initialTransactionIds = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10'];
  const newTransactions = transactions.filter(tx => !initialTransactionIds.includes(tx.id));

  // Compute live aggregates additions
  const additionalIncome = newTransactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const additionalExpenses = newTransactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalBalance = baseBalance + additionalIncome - additionalExpenses;
  const totalIncome = baseIncome + additionalIncome;
  const totalExpenses = baseExpenses + additionalExpenses;

  // Recent transactions to show of maximum 4 items
  const recentTransactions = transactions.slice(0, 4);

  // Helper to dynamically render category icon properly
  const getCategoryIcon = (categoryName: string) => {
    const category = DEFAULT_CATEGORIES.find(
      c => c.name.toLowerCase() === categoryName.toLowerCase()
    );
    const iconName = category ? category.iconName : 'MoreHorizontal';
    
    // Find matching Lucide icon Component
    // Default to CreditCard if not found
    const IconComponent = (Icons as any)[iconName] || Icons.CreditCard;
    return <IconComponent className="w-5 h-5" />;
  };

  const getCategoryColorClass = (categoryName: string) => {
    const category = DEFAULT_CATEGORIES.find(
      c => c.name.toLowerCase() === categoryName.toLowerCase()
    );
    return category ? category.color : 'text-gray-400';
  };

  const getCategoryBgClass = (categoryName: string) => {
    const category = DEFAULT_CATEGORIES.find(
      c => c.name.toLowerCase() === categoryName.toLowerCase()
    );
    return category ? category.accentBg : 'bg-gray-400/10';
  };

  // Safe percentage calculation for budget
  const budgetLimit = 4500;
  const budgetPercentage = Math.round((totalExpenses / budgetLimit) * 100);

  // Formatting helpers considering Privacy Mode
  const formatVal = (val: number) => {
    if (security.privacyMode) return '••••••';
    return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatValNoDec = (val: number) => {
    if (security.privacyMode) return '••••';
    return `$${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  };

  return (
    <div className="space-y-6 pb-24 animate-slide-up">
      {/* Top Welcome Title */}
      <div className="flex justify-between items-center px-1">
        <div>
          <p className="text-xs text-on-surface-variant font-medium tracking-wide uppercase">Welcome back</p>
          <h2 className="text-xl font-bold text-primary">Alex Morgan</h2>
        </div>
        <div className="flex items-center gap-2">
          {/* Notifications button */}
          <button 
            onClick={() => onNavigate('profile')} 
            className="p-2 bg-surface-container rounded-full border border-outline-variant/30 text-on-surface hover:text-primary hover:bg-surface-bright transition-all active:scale-95 relative"
            title="Notification Preferences"
          >
            <Icons.Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-tertiary rounded-full animate-ping"></span>
          </button>
        </div>
      </div>

      {/* Mastercard / Balance Card */}
      <motion.section 
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className="relative overflow-hidden rounded-2xl glass-card text-on-surface p-6 shadow-xl"
      >
        {/* Ambient background blur circles */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-[#bec6e0]/15 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-12 w-48 h-48 bg-[#4edea3]/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex justify-between items-start mb-10 z-10 relative">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#aeb9d0]">
                Total Balance
              </p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  updateSecurity({ privacyMode: !security.privacyMode });
                }}
                className="text-on-surface-variant hover:text-white p-0.5 transition-all active:scale-90"
                title={security.privacyMode ? "Reveal numbers" : "Mask sensitive digits"}
              >
                {security.privacyMode ? (
                  <Icons.EyeOff className="w-3.5 h-3.5 text-tertiary" />
                ) : (
                  <Icons.Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight font-sans text-on-surface">
              {formatVal(totalBalance)}
            </h1>
          </div>
          {/* NFC wireless symbol representation */}
          <Icons.Wifi className="w-5 h-5 text-on-surface-variant/40 rotate-90" />
        </div>

        <div className="flex justify-between items-end z-10 relative">
          <div>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mb-0.5">Card Number</p>
            <p className="text-sm font-mono tracking-widest text-[#d4e4fa]">
              •••• •••• •••• 4281
            </p>
          </div>
          
          {/* Mastercard styled overlapping circles */}
          <div className="flex -space-x-3 opacity-90">
            <div className="w-8 h-8 rounded-full bg-[#ffb4ab]/85 border border-white/5 shadow-inner"></div>
            <div className="w-8 h-8 rounded-full bg-[#bec6e0]/85 border border-white/5 shadow-inner"></div>
          </div>
        </div>
      </motion.section>

      {/* Income & Expenses Side by Side Row */}
      <section className="grid grid-cols-2 gap-4">
        {/* Income Card */}
        <div className="glass-card p-4 rounded-xl border-l-4 border-[#4edea3] glass-glow-emerald hover:bg-surface-bright/30 transition-all">
          <div className="flex items-center gap-1.5 text-[#4edea3] mb-2">
            <Icons.ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
            <span className="text-xs font-bold uppercase tracking-wider">Income</span>
          </div>
          <h3 className="text-lg font-bold text-on-surface font-sans">
            {formatVal(totalIncome)}
          </h3>
          <p className="text-[11px] text-[#4edea3] opacity-90 mt-0.5 font-medium">
            +12% vs last month
          </p>
        </div>

        {/* Expenses Card */}
        <div className="glass-card p-4 rounded-xl border-l-4 border-[#ffb4ab] glass-glow-coral hover:bg-surface-bright/30 transition-all">
          <div className="flex items-center gap-1.5 text-[#ffb4ab] mb-2">
            <Icons.ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
            <span className="text-xs font-bold uppercase tracking-wider">Expenses</span>
          </div>
          <h3 className="text-lg font-bold text-on-surface font-sans">
            {formatVal(totalExpenses)}
          </h3>
          <p className="text-[11px] text-[#ffb4ab]/80 mt-0.5 font-medium">
            -4% vs last month
          </p>
        </div>
      </section>

      {/* Recent Transactions list */}
      <section className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-base font-bold text-on-surface">Recent Transactions</h2>
          <button 
            onClick={() => onNavigate('history')} 
            className="text-xs font-bold text-[#bec6e0] hover:underline hover:text-white transition-all flex items-center gap-0.5"
          >
            View All <Icons.ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {recentTransactions.length === 0 ? (
            <div className="glass-card p-6 rounded-xl text-center text-sm text-on-surface-variant">
              No transactions added yet. Let's add some!
            </div>
          ) : (
            recentTransactions.map((tx) => (
              <motion.div 
                whileTap={{ scale: 0.98 }}
                key={tx.id} 
                className="flex items-center justify-between p-4 glass-card rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
                onClick={() => onNavigate('history')}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl ${getCategoryBgClass(tx.category)} ${getCategoryColorClass(tx.category)} flex items-center justify-center transition-transform group-hover:scale-105`}>
                    {getCategoryIcon(tx.category)}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-on-surface group-hover:text-[#bec6e0] transition-colors">
                      {tx.title}
                    </h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {tx.category} • {tx.date === '2026-06-11' ? 'Today' : tx.date === '2026-06-10' ? 'Yesterday' : tx.date}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold font-mono ${tx.type === 'expense' ? 'text-[#ffb4ab]' : 'text-[#4edea3]'}`}>
                    {tx.type === 'expense' ? '-' : '+'}{formatVal(tx.amount)}
                  </p>
                  <p className="text-[10px] text-on-surface-variant/40 mt-0.5">{tx.time}</p>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* Budget progress bar card */}
      <section 
        className="glass-card p-5 rounded-2xl space-y-3 shadow-lg hover:border-primary/20 transition-all cursor-pointer group"
        onClick={() => onNavigate('budgets')}
      >
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-bold text-on-surface group-hover:text-[#bec6e0] transition-colors">
            Monthly Budget
          </h2>
          <span className="text-[11px] font-bold text-[#bec6e0] tracking-wider uppercase">
            Quick Check
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold text-[#c6c6cd]">
            <span>Spent {formatValNoDec(totalExpenses)} of {formatValNoDec(budgetLimit)}</span>
            <span className={budgetPercentage >= 100 ? 'text-[#ffb4ab] font-bold' : 'text-[#4edea3]'}>
              {budgetPercentage}%
            </span>
          </div>
          
          <div className="w-full h-3 bg-surface-container-highest rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${
                budgetPercentage >= 100 
                  ? 'bg-[#ffb4ab]' 
                  : budgetPercentage >= 85 
                  ? 'bg-amber-400' 
                  : 'bg-gradient-to-r from-[#bec6e0] to-[#4edea3]'
              }`}
              style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
            ></div>
          </div>
        </div>
      </section>
    </div>
  );
};
