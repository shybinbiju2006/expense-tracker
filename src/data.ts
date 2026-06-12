import { Category, Transaction, BudgetLimit, UserProfile } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', iconName: 'Utensils', color: 'text-[#4edea3]', accentBg: 'bg-[#4edea3]/10' },
  { id: 'shopping', name: 'Shopping', iconName: 'ShoppingBag', color: 'text-[#bec6e0]', accentBg: 'bg-[#bec6e0]/10' },
  { id: 'travel', name: 'Travel', iconName: 'Plane', color: 'text-[#bcc7de]', accentBg: 'bg-[#bcc7de]/10' },
  { id: 'bills', name: 'Bills', iconName: 'Receipt', color: 'text-[#ffb4ab]', accentBg: 'bg-[#ffb4ab]/10' },
  { id: 'entertainment', name: 'Entertainment', iconName: 'Tv', color: 'text-purple-400', accentBg: 'bg-purple-400/10' },
  { id: 'health', name: 'Health', iconName: 'HeartPulse', color: 'text-pink-400', accentBg: 'bg-pink-400/10' },
  { id: 'other', name: 'Other', iconName: 'MoreHorizontal', color: 'text-gray-400', accentBg: 'bg-gray-400/10' }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    title: 'Netflix',
    amount: 15.99,
    type: 'expense',
    category: 'Entertainment',
    date: '2026-06-11',
    time: '07:15 PM'
  },
  {
    id: 't2',
    title: 'Whole Foods Market',
    amount: 64.20,
    type: 'expense',
    category: 'Food',
    date: '2026-06-11',
    time: '12:45 PM'
  },
  {
    id: 't3',
    title: 'MTA Subway',
    amount: 2.75,
    type: 'expense',
    category: 'Travel',
    date: '2026-06-11',
    time: '08:15 AM'
  },
  {
    id: 't4',
    title: 'Salary Deposit',
    amount: 4250.00,
    type: 'income',
    category: 'Other', // or Work
    date: '2026-06-11',
    time: '02:00 AM'
  },
  {
    id: 't5',
    title: 'Starbucks',
    amount: 6.45,
    type: 'expense',
    category: 'Food',
    date: '2026-06-10',
    time: '03:30 PM'
  },
  {
    id: 't6',
    title: 'Verizon Wireless',
    amount: 95.00,
    type: 'expense',
    category: 'Bills',
    date: '2026-06-10',
    time: '04:30 PM'
  },
  {
    id: 't7',
    title: 'Apple Store',
    amount: 199.00,
    type: 'expense',
    category: 'Shopping',
    date: '2026-06-10',
    time: '11:20 AM'
  },
  {
    id: 't8',
    title: 'Blue Bottle Coffee',
    amount: 5.50,
    type: 'expense',
    category: 'Food',
    date: '2026-06-10',
    time: '09:10 AM'
  },
  {
    id: 't9',
    title: 'Uber',
    amount: 24.50,
    type: 'expense',
    category: 'Travel',
    date: '2026-06-09',
    time: '11:15 AM'
  },
  {
    id: 't10',
    title: 'Freelance Payment',
    amount: 850.00,
    type: 'income',
    category: 'Other',
    date: '2026-06-08',
    time: '04:15 PM'
  }
];

export const INITIAL_BUDGETS: BudgetLimit[] = [
  { category: 'Food', limit: 600 },
  { category: 'Shopping', limit: 750 },
  { category: 'Travel', limit: 400 },
  { category: 'Entertainment', limit: 500 },
  { category: 'Bills', limit: 600 },
  { category: 'Health', limit: 300 }
];

export const INITIAL_PROFILE: UserProfile = {
  name: 'Alex Morgan',
  email: 'alex.morgan@spendly.com',
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBougYoaHqFqUL7XtZQ5kYYVTMY9t3uBpQpm6pC_Ao_g5bA-EuDB2mPlx1tXtDUnUEW7yEHczRZgKdrq3VuJeV7Cfmhg50yK20_s7LVAywv2sGTUue8OARj2yGPw2Ur0yKjRiWd64xK_gJxacisO6mpaTGvntQ_j-FViLFvRdfJA4__-9fQ6np1vLEL1epDBRudX7INikLCQ7MXxTQ5nlRZVyh7V_Rr2JTzzxLzYtHXm3Q4WXS5O0z4EfUO0GORRDyaAmuNoU2MGAU',
  memberSince: 'Jan 2022',
  totalSavings: 24580
};

// Local storage helpers
const STORAGE_PREFIX = 'spendly_';

export function getStoredData<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading localStorage', e);
  }
  return defaultValue;
}

export function setStoredData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error('Error writing localStorage', e);
  }
}
