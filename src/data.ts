import { Transaction, Account, SavingsGoal, UserProfile } from './types';

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_ACCOUNTS: Account[] = [];

export const INITIAL_GOALS: SavingsGoal[] = [];

export const INITIAL_USER: UserProfile = {
  isLoggedIn: false,
  email: '',
  fullName: 'Nuevo Usuario',
  level: 1,
  xp: 0
};
