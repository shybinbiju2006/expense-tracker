export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  iconName: string; // lucide-react icon identifier
  color: string;    // CSS class or hex
  accentBg: string; // Tailwind class for background tint
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string; // matches Category name or id
  date: string;     // ISO format 'YYYY-MM-DD'
  time: string;     // '02:00 AM'
}

export interface BudgetLimit {
  category: string;
  limit: number;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  memberSince: string;
  totalSavings: number;
}

export interface SecuritySettings {
  privacyMode: boolean;
  passcodeEnabled: boolean;
  passcode: string;
  biometricEnabled: boolean;
}
