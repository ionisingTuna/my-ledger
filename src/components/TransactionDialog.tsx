import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Category, Transaction, TransactionType } from '@/types/ledger';
import type { TransactionInput } from '@/hooks/useLedger';
import { categoriesForType, categoryIcons, categoryLabels } from '@/lib/categories';
import { parseAmount } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TransactionDialogProps {
  /** When set, the dialog edits this transaction instead of adding one. */
  transaction?: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: TransactionInput) => void;
  /** Show the built-in "Add Transaction" trigger button. */
  showTrigger?: boolean;
}

function toDateInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromDateInputValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  // Midday local time keeps the calendar day stable across time zones.
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function TransactionDialog({
  transaction,
  open,
  onOpenChange,
  onSubmit,
  showTrigger = false,
}: TransactionDialogProps) {
  const editing = transaction != null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {showTrigger && (
        <DialogTrigger asChild>
          <Button className="gap-2 rounded-xl px-4 sm:px-6 shadow-lg hover:shadow-xl transition-shadow">
            <Plus className="w-4 h-4" />
            Add Transaction
            <kbd className="hidden md:inline-flex items-center rounded border border-primary-foreground/40 px-1.5 text-[11px] font-medium">
              N
            </kbd>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {editing ? 'Edit Transaction' : 'New Transaction'}
          </DialogTitle>
          <DialogDescription>
            Saved on this device only. Nothing leaves your browser.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <TransactionForm
            key={transaction?.id ?? 'new'}
            transaction={transaction ?? null}
            onSubmit={(input) => {
              onSubmit(input);
              onOpenChange(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function TransactionForm({
  transaction,
  onSubmit,
}: {
  transaction: Transaction | null;
  onSubmit: (input: TransactionInput) => void;
}) {
  const editing = transaction != null;
  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense');
  const [amount, setAmount] = useState(transaction ? transaction.amount.toFixed(2) : '');
  const [category, setCategory] = useState<Category | ''>(transaction?.category ?? '');
  const [description, setDescription] = useState(transaction?.description ?? '');
  const [date, setDate] = useState(() => toDateInputValue(transaction?.date ?? new Date()));
  const [error, setError] = useState<string | null>(null);

  const handleTypeChange = (newType: string) => {
    const next = newType as TransactionType;
    setType(next);
    if (category && !categoriesForType[next].includes(category)) {
      setCategory('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      setError('Enter an amount above zero, like 12.50.');
      return;
    }
    if (!category) {
      setError('Pick a category.');
      return;
    }
    if (!description.trim()) {
      setError('Add a short description.');
      return;
    }
    const parsedDate = fromDateInputValue(date);
    if (parsedDate === null) {
      setError('Pick a valid date.');
      return;
    }
    onSubmit({
      type,
      amount: parsedAmount,
      category,
      description: description.trim(),
      date: parsedDate,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pt-2" noValidate>
      <Tabs value={type} onValueChange={handleTypeChange}>
        <TabsList className="grid w-full grid-cols-2 rounded-xl p-1">
          <TabsTrigger
            value="expense"
            className="rounded-lg data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive"
          >
            Expense
          </TabsTrigger>
          <TabsTrigger
            value="income"
            className="rounded-lg data-[state=active]:bg-success/10 data-[state=active]:text-success"
          >
            Income
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (EUR)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono">
              €
            </span>
            <Input
              id="amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-8 font-mono rounded-xl"
              autoFocus
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
          <SelectTrigger id="category" className="rounded-xl">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {categoriesForType[type].map((value) => (
              <SelectItem key={value} value={value} className="rounded-lg">
                {categoryIcons[value]} {categoryLabels[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          placeholder="What was this for?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-xl"
          maxLength={120}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full rounded-xl">
        {editing ? 'Save Changes' : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
      </Button>
    </form>
  );
}
