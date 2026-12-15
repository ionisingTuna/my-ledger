import type { Category, TransactionType } from '@/types/ledger';

export const CATEGORIES: readonly Category[] = [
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

export const categoryLabels: Record<Category, string> = {
  salary: 'Salary',
  freelance: 'Freelance',
  investment: 'Investment',
  gift: 'Gift',
  food: 'Food & Dining',
  transport: 'Transport',
  utilities: 'Utilities',
  entertainment: 'Entertainment',
  shopping: 'Shopping',
  healthcare: 'Healthcare',
  other: 'Other',
};

export const categoryIcons: Record<Category, string> = {
  salary: '💼',
  freelance: '💻',
  investment: '📈',
  gift: '🎁',
  food: '🍔',
  transport: '🚗',
  utilities: '💡',
  entertainment: '🎬',
  shopping: '🛍️',
  healthcare: '🏥',
  other: '📦',
};

export const categoriesForType: Record<TransactionType, Category[]> = {
  income: ['salary', 'freelance', 'investment', 'gift', 'other'],
  expense: ['food', 'transport', 'utilities', 'entertainment', 'shopping', 'healthcare', 'other'],
};
