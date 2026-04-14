import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, onSnapshot, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';

export const CATEGORIES = [
  { id: 'food', label: 'Food', emoji: '🍔', color: '#ef9a9a' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️', color: '#ce93d8' },
  { id: 'transport', label: 'Transport', emoji: '🚗', color: '#80cbc4' },
  { id: 'home', label: 'Home', emoji: '🏠', color: '#a5d6a7' },
  { id: 'bills', label: 'Bills', emoji: '💳', color: '#ffe082' },
  { id: 'entertainment', label: 'Entertainment', emoji: '🎬', color: '#f48fb1' },
  { id: 'car', label: 'Car', emoji: '🚙', color: '#80deea' },
  { id: 'travel', label: 'Travel', emoji: '✈️', color: '#b39ddb' },
  { id: 'family', label: 'Family', emoji: '👨‍👩‍👧', color: '#ffcc02' },
  { id: 'healthcare', label: 'Healthcare', emoji: '💊', color: '#ef5350' },
  { id: 'education', label: 'Education', emoji: '📚', color: '#42a5f5' },
  { id: 'groceries', label: 'Groceries', emoji: '🛒', color: '#66bb6a' },
  { id: 'gifts', label: 'Gifts', emoji: '🎁', color: '#ff7043' },
  { id: 'sports', label: 'Sports', emoji: '⚽', color: '#26c6da' },
  { id: 'beauty', label: 'Beauty', emoji: '💄', color: '#ec407a' },
  { id: 'work', label: 'Work', emoji: '💼', color: '#78909c' },
  { id: 'other', label: 'Other', emoji: '📦', color: '#8d6e63' },
];

const TIPS = [
  '💡 Pay yourself first — automate savings before spending.',
  '💡 The 50/30/20 rule: 50% needs, 30% wants, 20% savings.',
  '💡 Track every expense for 30 days to spot patterns.',
  '💡 An emergency fund of 3–6 months expenses = peace of mind.',
  '💡 Small daily coffees add up — ₹100/day = ₹36,500/year!',
  '💡 Invest early — compounding rewards patience above all.',
  '💡 Review subscriptions monthly — cut what you don\'t use.',
  '💡 Negotiate bills once a year; you\'d be surprised what sticks.',
  '💡 Set a "fun budget" — guilt-free spending keeps you on track.',
  '💡 Batch grocery shopping reduces impulse buys by ~30%.',
];

const defaultBudgets = {
  monthly: 30000,
  categories: Object.fromEntries(CATEGORIES.map(c => [c.id, 3000])),
};

const defaultGoals = [
  { id: '1', title: 'Travel Fund ✈️', target: 50000, saved: 12000, emoji: '✈️', color: '#b39ddb' },
  { id: '2', title: 'New Laptop 💻', target: 80000, saved: 35000, emoji: '💻', color: '#80cbc4' },
  { id: '3', title: 'Emergency Fund 🛡️', target: 100000, saved: 42000, emoji: '🛡️', color: '#a5d6a7' },
];

const FinanceContext = createContext();

export function FinanceProvider({ children }) {
  const { user } = useAuth();
  const [dataLoading, setDataLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState(defaultBudgets);
  const [goals, setGoals] = useState(defaultGoals);
  const [recurringTxns, setRecurringTxns] = useState([]);
  const [friends, setFriends] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);
  const [toast, setToast] = useState(null);
  const [tipIndex, setTipIndex] = useState(0);

  // Sync data from Firestore
  useEffect(() => {
    if (!user) {
      // Clear state on logout
      setTransactions([]);
      setBudgets(defaultBudgets);
      setGoals(defaultGoals);
      setRecurringTxns([]);
      setFriends([]);
      setCategories(CATEGORIES);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    const userDocRef = doc(db, 'users', user.uid);

    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.transactions) setTransactions(data.transactions);
        if (data.budgets) setBudgets(data.budgets);
        if (data.goals) setGoals(data.goals);
        if (data.recurringTxns) setRecurringTxns(data.recurringTxns);
        if (data.friends) setFriends(data.friends);
        if (data.categories) setCategories(data.categories);
      } else {
        // Initialize new user with default data
        setDoc(userDocRef, {
          transactions: [],
          budgets: defaultBudgets,
          goals: defaultGoals,
          recurringTxns: [],
          friends: [],
          categories: CATEGORIES,
          createdAt: new Date().toISOString()
        });
      }
      setDataLoading(false);
    }, (error) => {
      console.error("Firestore sync error:", error);
      setDataLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Helper to save data to Firestore
  const saveData = async (newData) => {
    if (!user) return;
    try {
      await setDoc(doc(db, 'users', user.uid), newData, { merge: true });
    } catch (err) {
      console.error("Error saving data:", err);
      showToast("Sync failed. Check your connection.", "error");
    }
  };

  useEffect(() => {
    const interval = setInterval(() => setTipIndex(i => (i + 1) % TIPS.length), 6000);
    return () => clearInterval(interval);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const addTransaction = useCallback((txn) => {
    const newTxn = { ...txn, id: Date.now().toString(), date: txn.date || new Date().toISOString() };
    const updated = [newTxn, ...transactions];
    setTransactions(updated);
    saveData({ transactions: updated });
    showToast('Transaction added! 🎉');
  }, [transactions, user]);

  const editTransaction = useCallback((id, updates) => {
    const updated = transactions.map(t => t.id === id ? { ...t, ...updates } : t);
    setTransactions(updated);
    saveData({ transactions: updated });
    showToast('Transaction updated ✏️');
  }, [transactions, user]);

  const deleteTransaction = useCallback((id) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    saveData({ transactions: updated });
    showToast('Transaction deleted 🗑️', 'info');
  }, [transactions, user]);

  const updateBudget = useCallback((updates) => {
    const updated = { ...budgets, ...updates };
    setBudgets(updated);
    saveData({ budgets: updated });
    showToast('Budget updated 💰');
  }, [budgets, user]);

  const addGoal = useCallback((goal) => {
    const updated = [...goals, { ...goal, id: Date.now().toString() }];
    setGoals(updated);
    saveData({ goals: updated });
    showToast('Goal added 🎯');
  }, [goals, user]);

  const updateGoal = useCallback((id, updates) => {
    const updated = goals.map(g => g.id === id ? { ...g, ...updates } : g);
    setGoals(updated);
    saveData({ goals: updated });
    showToast('Goal updated 🎯');
  }, [goals, user]);

  const deleteGoal = useCallback((id) => {
    const updated = goals.filter(g => g.id !== id);
    setGoals(updated);
    saveData({ goals: updated });
    showToast('Goal removed', 'info');
  }, [goals, user]);

  const addRecurring = useCallback((txn) => {
    const updated = [...recurringTxns, { ...txn, id: Date.now().toString() }];
    setRecurringTxns(updated);
    saveData({ recurringTxns: updated });
    showToast('Recurring transaction set 🔄');
  }, [recurringTxns, user]);

  const deleteRecurring = useCallback((id) => {
    const updated = recurringTxns.filter(t => t.id !== id);
    setRecurringTxns(updated);
    saveData({ recurringTxns: updated });
    showToast('Recurring removed', 'info');
  }, [recurringTxns, user]);

  const addCustomCategory = useCallback((cat) => {
    const newCat = { 
      ...cat, 
      id: `custom-${Date.now()}`, 
      color: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0') 
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    saveData({ categories: updated });
    showToast('Category added ✨');
  }, [categories, user]);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpense = transactions
    .filter(t => t.type === 'expense' && new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
    .reduce((s, t) => s + Number(t.amount), 0);

  const categorySpend = categories.reduce((acc, cat) => {
    acc[cat.id] = transactions
      .filter(t => t.type === 'expense' && t.category === cat.id && new Date(t.date).getMonth() === currentMonth)
      .reduce((s, t) => s + Number(t.amount), 0);
    return acc;
  }, {});

  const streak = (() => {
    if (!transactions.length) return 0;
    const dates = [...new Set(transactions.map(t => t.date?.slice(0, 10)))].sort().reverse();
    let count = 0;
    let current = new Date();
    current.setHours(0, 0, 0, 0);
    for (const d of dates) {
      const dt = new Date(d);
      const diff = Math.floor((current - dt) / 86400000);
      if (diff <= 1) { count++; current = dt; }
      else break;
    }
    return count;
  })();

  return (
    <FinanceContext.Provider value={{
      transactions, addTransaction, editTransaction, deleteTransaction,
      budgets, updateBudget,
      goals, addGoal, updateGoal, deleteGoal,
      recurringTxns, addRecurring, deleteRecurring,
      friends, setFriends,
      categories, addCustomCategory,
      toast, showToast,
      tipIndex, currentTip: TIPS[tipIndex], tips: TIPS,
      totalIncome, totalExpense, balance, monthlyExpense, categorySpend, streak,
      dataLoading
    }}>
      {children}
    </FinanceContext.Provider>
  );
}

export const useFinance = () => useContext(FinanceContext);
