import { useState, useEffect } from 'react';
import { Transaction, Account, SavingsGoal } from './types';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_ACCOUNTS,
  INITIAL_GOALS,
  INITIAL_USER,
} from './data';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import TransactionsView from './components/TransactionsView';
import AccountsView from './components/AccountsView';
import SavingsGuildView from './components/SavingsGuildView';
import AuthView from './components/AuthView';
import ProfileView from './components/ProfileView';
import { getXpRequiredForLevel } from './utils';

// Firebase core elements
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  // Application Data States
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Initialized false to prevent flash
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [familiarLevel, setFamiliarLevel] = useState(1);
  const [xpPoints, setXpPoints] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80'); // Default cat

  // Global search
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Firebase Authentication Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsLoggedIn(true);
        setEmail(user.email || '');
        
        // Fetch matching User Profile from firestore or start it with defaults
        const userRef = doc(db, 'users', user.uid);
        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const val = snap.data();
            setFullName(val.fullName || 'Nuevo Usuario');
            setFamiliarLevel(val.level || 1);
            setXpPoints(val.xp || 0);
            if (val.avatarUrl) setAvatarUrl(val.avatarUrl);
          } else {
            const defaults = {
              email: user.email || '',
              fullName: user.displayName || user.email?.split('@')[0] || 'Usuario',
              level: 1,
              xp: 0,
              avatarUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80'
            };
            await setDoc(userRef, defaults);
            setFullName(defaults.fullName);
            setFamiliarLevel(defaults.level);
            setXpPoints(defaults.xp);
            setAvatarUrl(defaults.avatarUrl);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setIsLoggedIn(false);
        setEmail('');
        setFullName('');
        setFamiliarLevel(1);
        setXpPoints(0);
        setAvatarUrl('https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80');
        setTransactions([]);
        setAccounts([]);
        setSavingsGoals([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time subcollection sync listeners with default seed database inserts
  useEffect(() => {
    if (!isLoggedIn || !auth.currentUser) return;
    const uid = auth.currentUser.uid;

    // Accounts Real-time Listener & Seeder
    const accountsRef = collection(db, 'users', uid, 'accounts');
    const unsubAcc = onSnapshot(accountsRef, async (snap) => {
      if (snap.empty) {
        setAccounts([]);
      } else {
        const list = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as Account));
        setAccounts(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/accounts`);
    });

    // Transactions Real-time Listener & Seeder
    const txRef = collection(db, 'users', uid, 'transactions');
    const unsubTx = onSnapshot(txRef, async (snap) => {
      if (snap.empty) {
        setTransactions([]);
      } else {
        const list = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as Transaction));
        setTransactions(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/transactions`);
    });

    // Savings Goals Real-time Listener & Seeder
    const goalsRef = collection(db, 'users', uid, 'savingsGoals');
    const unsubGoals = onSnapshot(goalsRef, async (snap) => {
      if (snap.empty) {
        setSavingsGoals([]);
      } else {
        const list = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as SavingsGoal));
        setSavingsGoals(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/savingsGoals`);
    });

    return () => {
      unsubAcc();
      unsubTx();
      unsubGoals();
    };
  }, [isLoggedIn]);

  // Action: Add Transaction
  const handleAddTransaction = async (newTx: Omit<Transaction, 'id'>) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const freshId = `tx-${Date.now()}`;
    const txDocRef = doc(db, 'users', uid, 'transactions', freshId);

    try {
      await setDoc(txDocRef, { ...newTx, id: freshId });

      // Dynamic balance updates inside corresponding accounts documents in Firestore
      const matchingAccount = accounts.find(a => a.name === newTx.account);
      if (matchingAccount) {
        const diff = newTx.type === 'income' ? newTx.amount : -newTx.amount;
        const nextBalance = Math.max(0, matchingAccount.balance + diff);
        const accDocRef = doc(db, 'users', uid, 'accounts', matchingAccount.id);
        await updateDoc(accDocRef, { balance: nextBalance });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}/transactions/${freshId}`);
    }
  };

  // Action: Delete Transaction
  const handleDeleteTransaction = async (id: string) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const txDocRef = doc(db, 'users', uid, 'transactions', id);
    try {
      await deleteDoc(txDocRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}/transactions/${id}`);
    }
  };

  // Action: Add account
  const handleAddAccount = async (newAcc: Omit<Account, 'id'>) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const freshId = `acc-${Date.now()}`;
    const accDocRef = doc(db, 'users', uid, 'accounts', freshId);
    try {
      await setDoc(accDocRef, { ...newAcc, id: freshId });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}/accounts/${freshId}`);
    }
  };

  // Action: Update Account Balance
  const handleUpdateAccountBalance = async (id: string, newBalance: number) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const accDocRef = doc(db, 'users', uid, 'accounts', id);
    try {
      await updateDoc(accDocRef, { balance: newBalance });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/accounts/${id}`);
    }
  };

  const handleEditAccount = async (id: string, updatedAcc: Partial<Account>) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const accDocRef = doc(db, 'users', uid, 'accounts', id);
    try {
      await updateDoc(accDocRef, updatedAcc);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/accounts/${id}`);
    }
  };

  // Action: Add goal
  const handleAddGoal = async (newGoal: Omit<SavingsGoal, 'id'>) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const freshId = `goal-${Date.now()}`;
    const goalDocRef = doc(db, 'users', uid, 'savingsGoals', freshId);
    try {
      await setDoc(goalDocRef, { ...newGoal, id: freshId });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}/savingsGoals/${freshId}`);
    }
  };

  // Dynamic Gamification
  const handleGainXP = async (amount: number) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;

    let nextXp = xpPoints + amount;
    let nextLevel = familiarLevel;
    let xpRequired = getXpRequiredForLevel(nextLevel);

    while (nextXp >= xpRequired) {
      nextXp -= xpRequired;
      nextLevel += 1;
      xpRequired = getXpRequiredForLevel(nextLevel);
    }

    setXpPoints(nextXp);
    setFamiliarLevel(nextLevel);

    const userRef = doc(db, 'users', uid);
    try {
      await updateDoc(userRef, {
        level: nextLevel,
        xp: nextXp
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const handleUpdateGoalProgress = async (goalId: string, addedAmount: number, sourceAccountName: string) => {
    if (!auth.currentUser) return;
    const goal = savingsGoals.find(g => g.id === goalId);
    if (!goal) return;

    const matchingAccount = accounts.find(a => a.name === sourceAccountName);
    if (!matchingAccount) {
      alert('Cuenta origen no encontrada.');
      return;
    }
    
    if (matchingAccount.balance < addedAmount) {
      alert('Saldo insuficiente en la cuenta seleccionada.');
      return;
    }

    await handleAddTransaction({
      amount: addedAmount,
      category: `Ahorro: ${goal.name}`,
      description: `Aporte a meta de ahorro: ${goal.name}`,
      date: new Date().toISOString().split('T')[0],
      type: 'transfer',
      account: sourceAccountName
    });

    const newCurrent = goal.current + addedAmount;
    const isCompleted = newCurrent >= goal.target && goal.current < goal.target;
    
    const uid = auth.currentUser.uid;
    const goalRef = doc(db, 'users', uid, 'savingsGoals', goalId);
    
    try {
      await updateDoc(goalRef, { 
        current: newCurrent,
        status: newCurrent >= (goal.target * 0.8) ? 'near-goal' : 'active'
      });
      // If just reached goal, give XP relative to target
      if (isCompleted) {
         const xpEarned = Math.floor(goal.target * 10);
         handleGainXP(xpEarned);
         alert(`¡Meta cumplida! Has ganado +${xpEarned} XP para tu mascota.`);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/savingsGoals/${goalId}`);
    }
  };

  // Action: Update avatar
  const handleUpdateAvatar = async (url: string) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const userRef = doc(db, 'users', uid);
    try {
      await updateDoc(userRef, { avatarUrl: url });
      setAvatarUrl(url);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentTab('dashboard');
    } catch (err) {
      alert('Error de cierre: ' + err);
    }
  };

  // Database Cloud Reset back to pre-defined states helper
  const handleResetData = async () => {
    if (!auth.currentUser) return;
    if (!window.confirm('¿Estás seguro de que deseas reiniciar tu base de datos y eliminar permanentemente tus cuentas, metas y movimientos?')) {
      return;
    }

    const uid = auth.currentUser.uid;

    try {
      // 1. Reset profile doc
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, {
        level: 1,
        xp: 0
      });

      // 2. Clear subcollection records
      for (const acc of accounts) {
        await deleteDoc(doc(db, 'users', uid, 'accounts', acc.id));
      }
      for (const tx of transactions) {
        await deleteDoc(doc(db, 'users', uid, 'transactions', tx.id));
      }
      for (const goal of savingsGoals) {
        await deleteDoc(doc(db, 'users', uid, 'savingsGoals', goal.id));
      }

      // 3. Re-hydrate
      for (const acc of INITIAL_ACCOUNTS) {
        await setDoc(doc(db, 'users', uid, 'accounts', acc.id), acc);
      }
      for (const tx of INITIAL_TRANSACTIONS) {
        await setDoc(doc(db, 'users', uid, 'transactions', tx.id), tx);
      }
      for (const goal of INITIAL_GOALS) {
        await setDoc(doc(db, 'users', uid, 'savingsGoals', goal.id), goal);
      }

      alert('🔒 ¡Datos reiniciados con éxito en la nube!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }
  };

  // Wealth GP calculator
  const calculateTotalWealthGP = () => {
    return accounts.reduce((acc, account) => {
      const multiplier = account.currency === '₿' ? 1350 : 1;
      return acc + (account.balance * multiplier);
    }, 0);
  };

  const monthlyYieldGP = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expensesGP = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  if (!isLoggedIn) {
    return <AuthView onLogin={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#e5e1e4] flex relative">
      {/* Background ambient decorative light effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#bd93f9]/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#75d4e8]/5 blur-[100px] rounded-full"></div>
      </div>

      {/* Persistent Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenLogModal={() => setCurrentTab('transactions')}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
        fullName={fullName}
      />

      {/* Main Content Area */}
      <div className="flex-1 ml-[280px] flex flex-col min-h-screen relative z-10">
        
        {/* Top Navbar */}
        <Header
          onSearch={setSearchTerm}
          onOpenProfile={() => setCurrentTab('profile')}
          fullName={fullName}
          avatarUrl={avatarUrl}
          isLoggedIn={isLoggedIn}
        />

        {/* Dynamic page container */}
        <main className="flex-1 pt-24 px-8 pb-12 mt-4">
          <div className="max-w-7xl mx-auto w-full">
            {currentTab === 'dashboard' && (
              <DashboardView
                totalWealthGP={calculateTotalWealthGP()}
                monthlyYieldGP={monthlyYieldGP}
                expensesGP={expensesGP}
                transactions={transactions}
                savingsGoals={savingsGoals}
                familiarLevel={familiarLevel}
                xpPoints={xpPoints}
                onNavigateToTab={setCurrentTab}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}

            {currentTab === 'transactions' && (
              <TransactionsView
                transactions={transactions}
                accounts={accounts}
                onAddTransaction={handleAddTransaction}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}

            {currentTab === 'accounts' && (
              <AccountsView
                accounts={accounts}
                onAddAccount={handleAddAccount}
                onUpdateAccountBalance={handleUpdateAccountBalance}
                onEditAccount={handleEditAccount}
              />
            )}

            {currentTab === 'guild' && (
              <SavingsGuildView
                savingsGoals={savingsGoals}
                accounts={accounts}
                onAddGoal={handleAddGoal}
                onUpdateGoalProgress={handleUpdateGoalProgress}
                familiarLevel={familiarLevel}
                xpPoints={xpPoints}
              />
            )}

            {currentTab === 'profile' && (
              <ProfileView
                fullName={fullName}
                email={email}
                avatarUrl={avatarUrl}
                familiarLevel={familiarLevel}
                xpPoints={xpPoints}
                onLogout={handleLogout}
                onResetData={handleResetData}
                onUpdateAvatar={handleUpdateAvatar}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
