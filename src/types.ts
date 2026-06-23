export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: 'income' | 'expense' | 'transfer';
  account: string;
}

export interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
  detail: string;
  changePercent: number;
  isUp: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  fundName: string;
  current: number;
  target: number;
  status: 'active' | 'near-goal';
}

export interface UserProfile {
  isLoggedIn: boolean;
  email: string;
  fullName: string;
  level: number;
  xp: number;
}
