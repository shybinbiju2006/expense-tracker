import React, { useState } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Dashboard } from './components/Dashboard';
import { AddTransaction } from './components/AddTransaction';
import { History } from './components/History';
import { Budgets } from './components/Budgets';
import { Profile } from './components/Profile';
import { LockScreen } from './components/LockScreen';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type TabType = 'dashboard' | 'history' | 'add' | 'budgets' | 'profile';

const MainAppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const { profile, isAppLocked } = useFinance();

  if (isAppLocked) {
    return <LockScreen />;
  }

  // Helper to render current screen based on tab
  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigate={(tab) => setActiveTab(tab)} />;
      case 'add':
        return <AddTransaction onNavigate={(tab) => setActiveTab(tab)} />;
      case 'history':
        return <History />;
      case 'budgets':
        return <Budgets />;
      case 'profile':
        return <Profile />;
      default:
        return <Dashboard onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  // Helper to resolve title based on route
  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Spendly';
      case 'history':
        return 'History';
      case 'budgets':
        return 'Budgets';
      case 'profile':
        return 'Profile';
      case 'add':
        return 'Add Ledger';
      default:
        return 'Spendly';
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-surface-dim min-h-screen text-on-surface flex flex-col shadow-2xl relative select-none">
      
      {/* Top sticky Application Header (only hidden in Full 'Add Transaction' screen for focused simplicity) */}
      {activeTab !== 'add' && (
        <header className="sticky top-0 bg-surface-dim/95 backdrop-blur-md z-40 flex justify-between items-center px-5 py-4 border-b border-outline-variant/10 select-none">
          <div className="flex items-center gap-2.5">
            <div 
              onClick={() => setActiveTab('profile')}
              className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary/25 cursor-pointer active:scale-95 transition-transform"
            >
              <img 
                src={profile.avatarUrl} 
                alt="Profile Avatar Link" 
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="font-extrabold text-lg text-primary tracking-tight font-sans">
              {getHeaderTitle()}
            </h1>
          </div>
          
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setActiveTab('add')}
              className="p-2 text-on-surface-variant hover:text-white hover:bg-surface-bright/35 rounded-lg active:scale-95 transition-all"
              title="Add Transaction"
            >
              <Icons.Plus className="w-5 h-5 text-tertiary font-bold" />
            </button>
          </div>
        </header>
      )}

      {/* Main Screen Scroll Stage */}
      <main className="flex-1 overflow-y-auto px-5 pt-4 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="h-full flex flex-col"
          >
            {renderActiveScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global persistent 5-tab Bottom Navigation rail */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 bg-surface-container/95 backdrop-blur-lg border-t border-outline-variant/35 px-4 pt-2.5 pb-safe shadow-[0px_-8px_30px_rgba(0,0,0,0.65)] rounded-t-2xl flex justify-between items-center">
        
        {/* Dashboard index */}
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 active:scale-90 flex-1 ${activeTab === 'dashboard' ? 'text-primary bg-secondary-container bg-opacity-35 font-bold px-3 py-2 border border-outline-variant/25 active-tab-glow' : 'text-on-surface-variant hover:text-white'}`}
        >
          <Icons.LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] uppercase font-bold tracking-wider mt-1 scale-90">Dashboard</span>
        </button>

        {/* Audit general Ledger */}
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 active:scale-90 flex-1 ${activeTab === 'history' ? 'text-primary bg-secondary-container bg-opacity-35 font-bold px-3 py-2 border border-outline-variant/25 active-tab-glow' : 'text-on-surface-variant hover:text-white'}`}
        >
          <Icons.Clock3 className="w-5 h-5" />
          <span className="text-[10px] uppercase font-bold tracking-wider mt-1 scale-90">History</span>
        </button>

        {/* Center floating add ledger button */}
        <div className="flex-1 flex justify-center -mt-6">
          <button 
            onClick={() => setActiveTab('add')}
            className={`w-14 h-14 bg-gradient-to-r from-tertiary to-on-tertiary-container text-on-tertiary border-4 border-background flex items-center justify-center rounded-full shadow-lg active:scale-95 hover:shadow-tertiary/20 hover:scale-102 transition-all duration-250`}
            title="Create Cash Entry"
          >
            <Icons.Plus className="w-6 h-6 stroke-[3.5] text-black" />
          </button>
        </div>

        {/* Budgets metrics */}
        <button 
          onClick={() => setActiveTab('budgets')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 active:scale-90 flex-1 ${activeTab === 'budgets' ? 'text-primary bg-secondary-container bg-opacity-35 font-bold px-3 py-2 border border-outline-variant/25 active-tab-glow' : 'text-on-surface-variant hover:text-white'}`}
        >
          <Icons.PieChart className="w-5 h-5" />
          <span className="text-[10px] uppercase font-bold tracking-wider mt-1 scale-90">Budgets</span>
        </button>

        {/* User profile details */}
        <button 
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 active:scale-90 flex-1 ${activeTab === 'profile' ? 'text-primary bg-secondary-container bg-opacity-35 font-bold px-3 py-2 border border-outline-variant/25 active-tab-glow' : 'text-on-surface-variant hover:text-white'}`}
        >
          <Icons.User className="w-5 h-5" />
          <span className="text-[10px] uppercase font-bold tracking-wider mt-1 scale-90">Profile</span>
        </button>

      </nav>
    </div>
  );
};

export default function App() {
  return (
    <FinanceProvider>
      {/* Visual canvas outer backdrop centered */}
      <div className="bg-[#010f1f] text-on-background min-h-screen flex items-center justify-center w-full ">
        <MainAppContent />
      </div>
    </FinanceProvider>
  );
}
