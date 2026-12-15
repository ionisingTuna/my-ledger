import type { Category, Transaction, TransactionType } from '@/types/ledger';
import { CATEGORIES } from '@/lib/categories';
import { roundToCents } from '@/lib/format';

export interface StoredTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string;
}

export function isStoredTransaction(value: unknown): value is StoredTransaction {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    t.id.length > 0 &&
    (t.type === 'income' || t.type === 'expense') &&
    typeof t.amount === 'number' &&
    Number.isFinite(t.amount) &&
    t.amount > 0 &&
    typeof t.category === 'string' &&
    CATEGORIES.includes(t.category as Category) &&
    typeof t.description === 'string' &&
    typeof t.date === 'string' &&
    !Number.isNaN(new Date(t.date).getTime())
  );
}

export function toTransaction(t: StoredTransaction): Transaction {
  return {
    id: t.id,
    type: t.type,
    amount: roundToCents(t.amount),
    category: t.category,
    description: t.description,
    date: new Date(t.date),
  };
}

export function toStoredTransaction(t: Transaction): StoredTransaction {
  return {
    id: t.id,
    type: t.type,
    amount: roundToCents(t.amount),
    category: t.category,
    description: t.description,
    date: t.date.toISOString(),
  };
}

export const BACKUP_FORMAT = 'my-ledger-backup';
export const BACKUP_VERSION = 1;

/** Versioned JSON backup of the whole ledger. */
export function exportBackupJson(transactions: Transaction[]): string {
  return JSON.stringify(
    {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      transactions: transactions.map(toStoredTransaction),
    },
    null,
    2,
  );
}

export interface ImportResult {
  transactions: Transaction[];
  skipped: number;
}

/**
 * Parse a backup file. Accepts the versioned backup format and, for
 * robustness, a bare array of transactions (the localStorage shape).
 * Throws on anything that is not recognisable as a ledger backup.
 */
export function parseBackupJson(raw: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('That file is not valid JSON.');
  }

  let list: unknown;
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (
    typeof parsed === 'object' &&
    parsed !== null &&
    (parsed as Record<string, unknown>).format === BACKUP_FORMAT &&
    Array.isArray((parsed as Record<string, unknown>).transactions)
  ) {
    list = (parsed as Record<string, unknown>).transactions;
  } else {
    throw new Error('That file is not a My Ledger backup.');
  }

  const entries = list as unknown[];
  const valid = entries.filter(isStoredTransaction);
  // De-duplicate by id, keeping the first occurrence.
  const seen = new Set<string>();
  const transactions: Transaction[] = [];
  for (const entry of valid) {
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    transactions.push(toTransaction(entry));
  }
  return { transactions, skipped: entries.length - transactions.length };
}

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** CSV export for spreadsheets. Amounts are signed: income positive. */
export function exportCsv(transactions: Transaction[]): string {
  const rows = [...transactions]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((t) =>
      [
        t.date.toISOString().slice(0, 10),
        t.type,
        t.category,
        csvCell(t.description),
        (t.type === 'income' ? t.amount : -t.amount).toFixed(2),
      ].join(','),
    );
  return ['date,type,category,description,amount_eur', ...rows].join('\n') + '\n';
}

export interface MonthTotals {
  income: number;
  expenses: number;
  net: number;
}

/** Income, expenses and net for the calendar month containing `when`. */
export function monthTotals(transactions: Transaction[], when: Date): MonthTotals {
  let income = 0;
  let expenses = 0;
  for (const t of transactions) {
    if (t.date.getFullYear() === when.getFullYear() && t.date.getMonth() === when.getMonth()) {
      if (t.type === 'income') income += t.amount;
      else expenses += t.amount;
    }
  }
  income = roundToCents(income);
  expenses = roundToCents(expenses);
  return { income, expenses, net: roundToCents(income - expenses) };
}
