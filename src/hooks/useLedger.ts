import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { Transaction, LedgerState, TransactionType, Category } from '@/types/ledger';
import { isStoredTransaction, toStoredTransaction, toTransaction } from '@/lib/ledger-io';
import { roundToCents } from '@/lib/format';

export const STORAGE_KEY = 'my-ledger:transactions:v1';
const CORRUPT_BACKUP_KEY = 'my-ledger:transactions:corrupt-backup';

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

/** Example rows a new user can load explicitly. Dated relative to today. */
function exampleTransactions(): Transaction[] {
  const daysAgo = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(12, 0, 0, 0);
    return d;
  };
  return [
    { id: generateId(), type: 'income', amount: 5000, category: 'salary', description: 'Monthly salary (example)', date: daysAgo(12) },
    { id: generateId(), type: 'expense', amount: 150, category: 'food', description: 'Grocery shopping (example)', date: daysAgo(7) },
    { id: generateId(), type: 'expense', amount: 85, category: 'utilities', description: 'Electric bill (example)', date: daysAgo(5) },
    { id: generateId(), type: 'income', amount: 800, category: 'freelance', description: 'Design project (example)', date: daysAgo(2) },
    { id: generateId(), type: 'expense', amount: 45, category: 'entertainment', description: 'Movie night (example)', date: daysAgo(1) },
  ];
}

interface LoadResult {
  transactions: Transaction[];
  /** True when saved data existed but could not be read. */
  loadFailed: boolean;
}

function loadTransactions(): LoadResult {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { transactions: [], loadFailed: true };
  }
  if (raw === null) return { transactions: [], loadFailed: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('not an array');
    return {
      transactions: parsed.filter(isStoredTransaction).map(toTransaction),
      loadFailed: false,
    };
  } catch {
    // Keep the unreadable data aside instead of silently overwriting it.
    try {
      window.localStorage.setItem(CORRUPT_BACKUP_KEY, raw);
    } catch {
      // Nothing more we can do; the warning banner still shows.
    }
    return { transactions: [], loadFailed: true };
  }
}

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: Date;
}

export function useLedger() {
  const [initial] = useState(loadTransactions);
  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [storageError, setStorageError] = useState<string | null>(
    initial.loadFailed
      ? 'Saved data could not be read, so the ledger started empty. The unreadable data was kept aside in this browser.'
      : null,
  );
  const transactionsRef = useRef(transactions);
  useEffect(() => {
    transactionsRef.current = transactions;
  }, [transactions]);

  /** Apply a change and write it through to localStorage immediately. */
  const commit = useCallback((updater: (prev: Transaction[]) => Transaction[]) => {
    const next = updater(transactionsRef.current);
    transactionsRef.current = next;
    setTransactions(next);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next.map(toStoredTransaction)),
      );
      setStorageError((prev) =>
        prev && prev.startsWith('Changes could not be saved') ? null : prev,
      );
    } catch {
      setStorageError(
        'Changes could not be saved in this browser (storage full or blocked). Export a backup to keep your data.',
      );
    }
  }, []);

  // Keep open tabs in sync.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (!Array.isArray(parsed)) return;
        const next = parsed.filter(isStoredTransaction).map(toTransaction);
        transactionsRef.current = next;
        setTransactions(next);
      } catch {
        // Ignore unreadable writes from elsewhere.
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addTransaction = useCallback((input: TransactionInput) => {
    const amount = roundToCents(input.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    const newTransaction: Transaction = {
      id: generateId(),
      type: input.type,
      amount,
      category: input.category,
      description: input.description.trim(),
      date: input.date,
    };
    commit((prev) => [newTransaction, ...prev]);
  }, [commit]);

  const editTransaction = useCallback((id: string, input: TransactionInput) => {
    const amount = roundToCents(input.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    commit((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, type: input.type, amount, category: input.category, description: input.description.trim(), date: input.date }
          : t,
      ),
    );
  }, [commit]);

  const deleteTransaction = useCallback((id: string) => {
    commit((prev) => prev.filter((t) => t.id !== id));
  }, [commit]);

  /** Put a deleted transaction back (undo). No-op if it already exists. */
  const restoreTransaction = useCallback((transaction: Transaction) => {
    commit((prev) =>
      prev.some((t) => t.id === transaction.id) ? prev : [transaction, ...prev],
    );
  }, [commit]);

  /** Replace the whole ledger, e.g. from an imported backup. */
  const replaceTransactions = useCallback(
    (next: Transaction[]) => commit(() => next),
    [commit],
  );

  const loadExamples = useCallback(() => {
    commit((prev) => (prev.length === 0 ? exampleTransactions() : prev));
  }, [commit]);

  const ledgerState: LedgerState = useMemo(() => {
    const totalIncome = roundToCents(
      transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
    );
    const totalExpenses = roundToCents(
      transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
    );
    return {
      transactions: [...transactions].sort((a, b) => b.date.getTime() - a.date.getTime()),
      balance: roundToCents(totalIncome - totalExpenses),
      totalIncome,
      totalExpenses,
    };
  }, [transactions]);

  return {
    ...ledgerState,
    storageError,
    addTransaction,
    editTransaction,
    deleteTransaction,
    restoreTransaction,
    replaceTransactions,
    loadExamples,
  };
}
