import { useState, useCallback, useMemo } from 'react';
import { Transaction, LedgerState, TransactionType, Category } from '@/types/ledger';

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

export function useLedger() {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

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
