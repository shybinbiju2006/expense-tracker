import React, { createContext, useContext, useState, useEffect } from 'react';
import { Transaction, BudgetLimit, UserProfile, SecuritySettings } from '../types';
import { 
  getStoredData, 
  setStoredData, 
  INITIAL_TRANSACTIONS, 
  INITIAL_BUDGETS, 
  INITIAL_PROFILE 
} from '../data';

interface FinanceContextType {
  transactions: Transaction[];
  budgets: BudgetLimit[];
  profile: UserProfile;
  security: SecuritySettings;
  isAppLocked: boolean;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date' | 'time'>) => void;
  deleteTransaction: (id: string) => void;
  updateBudget: (category: string, newLimit: number) => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
  updateSecurity: (updated: Partial<SecuritySettings>) => void;
  setIsAppLocked: (locked: boolean) => void;
  resetAll: () => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => 
    getStoredData<Transaction[]>('transactions', INITIAL_TRANSACTIONS)
  );

  const [budgets, setBudgets] = useState<BudgetLimit[]>(() => 
    getStoredData<BudgetLimit[]>('budgets', INITIAL_BUDGETS)
  );

  const [profile, setProfile] = useState<UserProfile>(() => 
    getStoredData<UserProfile>('profile', INITIAL_PROFILE)
  );

  const [security, setSecurity] = useState<SecuritySettings>(() =>
    getStoredData<SecuritySettings>('security', {
      privacyMode: false,
      passcodeEnabled: false,
      passcode: '1234',
      biometricEnabled: false
    })
  );

  const [isAppLocked, setIsAppLocked] = useState<boolean>(() => {
    // If passcode is enabled, trigger passcode overlay on app start
    const stored = getStoredData<SecuritySettings>('security', {
      privacyMode: false,
      passcodeEnabled: false,
      passcode: '1234',
      biometricEnabled: false
    });
    return stored.passcodeEnabled;
  });

  // Sync to local storage
  useEffect(() => {
    setStoredData('transactions', transactions);
  }, [transactions]);

  useEffect(() => {
    setStoredData('budgets', budgets);
  }, [budgets]);

  useEffect(() => {
    setStoredData('profile', profile);
  }, [profile]);

  useEffect(() => {
    setStoredData('security', security);
  }, [security]);

  // Actions
  const addTransaction = (t: Omit<Transaction, 'id' | 'date' | 'time'>) => {
    const now = new Date();
    // Format YYYY-MM-DD
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    // Format time, e.g. "04:30 PM"
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // safety
    const hoursStr = String(hours).padStart(2, '0');
    const timeStr = `${hoursStr}:${minutes} ${ampm}`;

    const newTx: Transaction = {
      ...t,
      id: 'tx_uuid_' + Math.random().toString(36).substr(2, 9),
      date: dateStr,
      time: timeStr
    };

    setTransactions(prev => [newTx, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
  };

  const updateBudget = (category: string, newLimit: number) => {
    setBudgets(prev => 
      prev.map(b => b.category.toLowerCase() === category.toLowerCase() ? { ...b, limit: newLimit } : b)
    );
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    setProfile(prev => ({
      ...prev,
      ...updated
    }));
  };

  const updateSecurity = (updated: Partial<SecuritySettings>) => {
    setSecurity(prev => ({
      ...prev,
      ...updated
    }));
  };

  const resetAll = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
    setProfile(INITIAL_PROFILE);
    setSecurity({
      privacyMode: false,
      passcodeEnabled: false,
      passcode: '1234',
      biometricEnabled: false
    });
    setIsAppLocked(false);
  };

  return (
    <FinanceContext.Provider value={{
      transactions,
      budgets,
      profile,
      security,
      isAppLocked,
      addTransaction,
      deleteTransaction,
      updateBudget,
      updateProfile,
      updateSecurity,
      setIsAppLocked,
      resetAll
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
