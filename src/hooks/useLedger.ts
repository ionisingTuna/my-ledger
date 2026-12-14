import { useState, useCallback, useMemo, useEffect } from 'react';
import { Transaction, LedgerState, TransactionType, Category } from '@/types/ledger';

export const STORAGE_KEY = 'my-ledger:transactions:v1';

const generateId = () => Math.random().toString(36).substring(2, 9);

const initialTransactions: Transaction[] = [
  {
    id: generateId(),
    type: 'income',
    amount: 5000,
    category: 'salary',
    description: 'Monthly salary',
    date: new Date(2026, 0, 15),
  },
  {
    id: generateId(),
    type: 'expense',
    amount: 150,
    category: 'food',
    description: 'Grocery shopping',
    date: new Date(2026, 0, 20),
  },
  {
    id: generateId(),
    type: 'expense',
    amount: 85,
    category: 'utilities',
    description: 'Electric bill',
    date: new Date(2026, 0, 22),
  },
  {
    id: generateId(),
    type: 'income',
    amount: 800,
    category: 'freelance',
    description: 'Design project',
    date: new Date(2026, 0, 25),
  },
  {
    id: generateId(),
    type: 'expense',
    amount: 45,
    category: 'entertainment',
    description: 'Movie night',
    date: new Date(2026, 0, 26),
  },
];

const CATEGORIES: readonly Category[] = [
  'salary',
  'freelance',
  'investment',
  'gift',
  'food',
  'transport',
  'utilities',
  'entertainment',
  'shopping',
  'healthcare',
  'other',
];

interface StoredTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string;
}

function isStoredTransaction(value: unknown): value is StoredTransaction {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    (t.type === 'income' || t.type === 'expense') &&
    typeof t.amount === 'number' &&
    Number.isFinite(t.amount) &&
    typeof t.category === 'string' &&
    CATEGORIES.includes(t.category as Category) &&
    typeof t.description === 'string' &&
    typeof t.date === 'string' &&
    !Number.isNaN(new Date(t.date).getTime())
  );
}

function loadTransactions(): Transaction[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return initialTransactions;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return initialTransactions;
    return parsed.filter(isStoredTransaction).map((t) => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      category: t.category,
      description: t.description,
      date: new Date(t.date),
    }));
  } catch {
    return initialTransactions;
  }
}

function saveTransactions(transactions: Transaction[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    // Storage unavailable or full; the ledger keeps working in memory.
  }
}

export function useLedger() {
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const addTransaction = useCallback((
    type: TransactionType,
    amount: number,
    category: Category,
    description: string,
    date: Date = new Date()
  ) => {
    const newTransaction: Transaction = {
      id: generateId(),
      type,
      amount,
      category,
      description,
      date,
    };
    setTransactions(prev => [newTransaction, ...prev]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const ledgerState: LedgerState = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      transactions: [...transactions].sort((a, b) => b.date.getTime() - a.date.getTime()),
      balance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses,
    };
  }, [transactions]);

  return {
    ...ledgerState,
    addTransaction,
    deleteTransaction,
  };
}
