import { useEffect, useMemo, useRef, useState } from 'react';
import { format } from 'date-fns';
import { AlertTriangle, BookOpen, Download, Search, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useLedger, type TransactionInput } from '@/hooks/useLedger';
import type { Category, Transaction, TransactionType } from '@/types/ledger';
import { CATEGORIES, categoryLabels } from '@/lib/categories';
import { formatCurrency, roundToCents } from '@/lib/format';
import { exportBackupJson, exportCsv, monthTotals, parseBackupJson } from '@/lib/ledger-io';
import { BalanceCard } from '@/components/BalanceCard';
import { TransactionList } from '@/components/TransactionList';
import { TransactionDialog } from '@/components/TransactionDialog';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type TypeFilter = 'all' | TransactionType;
type CategoryFilter = 'all' | Category;

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const Index = () => {
  const {
    transactions,
    balance,
    totalIncome,
    totalExpenses,
    storageError,
    addTransaction,
    editTransaction,
    deleteTransaction,
    restoreTransaction,
    replaceTransactions,
    loadExamples,
  } = useLedger();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const importInputRef = useRef<HTMLInputElement>(null);

  // Press N anywhere (outside a text field) to add a transaction.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (target?.isContentEditable) return;
      if (event.key.toLowerCase() === 'n' && !dialogOpen) {
        event.preventDefault();
        setEditing(null);
        setDialogOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dialogOpen]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (query && !t.description.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [transactions, search, typeFilter, categoryFilter]);

  const filteredNet = useMemo(
    () =>
      roundToCents(
        filtered.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0),
      ),
    [filtered],
  );
  const filtersActive = search.trim() !== '' || typeFilter !== 'all' || categoryFilter !== 'all';
  const now = useMemo(() => new Date(), []);
  const month = useMemo(() => monthTotals(transactions, now), [transactions, now]);

  const handleDialogSubmit = (input: TransactionInput) => {
    if (editing) {
      editTransaction(editing.id, input);
      toast.success('Transaction updated');
    } else {
      addTransaction(input);
      toast.success('Transaction added');
    }
    setEditing(null);
  };

  const handleDelete = (transaction: Transaction) => {
    deleteTransaction(transaction.id);
    toast.success(`Deleted "${transaction.description}"`, {
      action: {
        label: 'Undo',
        onClick: () => restoreTransaction(transaction),
      },
    });
  };

  const handleExportBackup = () => {
    download(
      `my-ledger-backup-${format(new Date(), 'yyyy-MM-dd')}.json`,
      exportBackupJson(transactions),
      'application/json',
    );
    toast.success('Backup downloaded');
  };

  const handleExportCsv = () => {
    download(
      `my-ledger-${format(new Date(), 'yyyy-MM-dd')}.csv`,
      exportCsv(transactions),
      'text/csv',
    );
    toast.success('CSV downloaded');
  };

  const handleImportFile = async (file: File) => {
    try {
      const { transactions: imported, skipped } = parseBackupJson(await file.text());
      replaceTransactions(imported);
      toast.success(
        `Imported ${imported.length} transactions` +
          (skipped > 0 ? `, skipped ${skipped} invalid entries` : ''),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Import failed.');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-xl bg-primary/10 shrink-0">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight leading-tight">Ledger</h1>
                <p className="text-xs text-muted-foreground hidden sm:block">
                  Private by design: data stays on this device
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <ThemeToggle />
              <TransactionDialog
                transaction={editing}
                open={dialogOpen}
                onOpenChange={(open) => {
                  setDialogOpen(open);
                  if (!open) setEditing(null);
                }}
                onSubmit={handleDialogSubmit}
                showTrigger
              />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 sm:py-8 max-w-4xl">
        <div className="space-y-6">
          {storageError && (
            <Card className="p-4 rounded-2xl border-destructive/40 bg-destructive/5">
              <p className="flex items-start gap-2 text-sm">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-destructive" />
                <span>{storageError}</span>
              </p>
            </Card>
          )}

          <section aria-label="Balance overview">
            <BalanceCard
              balance={balance}
              totalIncome={totalIncome}
              totalExpenses={totalExpenses}
              month={month}
              monthLabel={format(now, 'MMMM yyyy')}
            />
          </section>

          <section aria-label="Transactions">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-lg font-semibold">Transactions</h2>
              <span className="text-sm text-muted-foreground">
                {filtersActive
                  ? `${filtered.length} of ${transactions.length} shown, net ${filteredNet >= 0 ? '+' : '-'}${formatCurrency(Math.abs(filteredNet))}`
                  : `${transactions.length} total`}
              </span>
            </div>

            {transactions.length > 0 && (
              <div className="flex flex-col sm:flex-row gap-2 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search descriptions"
                    aria-label="Search descriptions"
                    className="pl-9 rounded-xl"
                  />
                </div>
                <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as TypeFilter)}>
                  <SelectTrigger className="rounded-xl sm:w-40" aria-label="Filter by type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="income">Income only</SelectItem>
                    <SelectItem value="expense">Expenses only</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={categoryFilter}
                  onValueChange={(v) => setCategoryFilter(v as CategoryFilter)}
                >
                  <SelectTrigger className="rounded-xl sm:w-48" aria-label="Filter by category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">All categories</SelectItem>
                    {CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {categoryLabels[category]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {transactions.length === 0 ? (
              <Card className="glass-card p-8 rounded-2xl text-center space-y-4">
                <p className="text-muted-foreground">
                  No transactions yet. Add your first one, or load examples to look around.
                  Everything is saved on this device only.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    className="rounded-xl"
                    onClick={() => {
                      setEditing(null);
                      setDialogOpen(true);
                    }}
                  >
                    Add Transaction
                  </Button>
                  <Button variant="outline" className="rounded-xl" onClick={loadExamples}>
                    Load Examples
                  </Button>
                </div>
              </Card>
            ) : filtered.length === 0 ? (
              <Card className="glass-card p-8 rounded-2xl text-center space-y-4">
                <p className="text-muted-foreground">No transactions match these filters.</p>
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => {
                    setSearch('');
                    setTypeFilter('all');
                    setCategoryFilter('all');
                  }}
                >
                  Clear Filters
                </Button>
              </Card>
            ) : (
              <TransactionList
                transactions={filtered}
                onEdit={(transaction) => {
                  setEditing(transaction);
                  setDialogOpen(true);
                }}
                onDelete={handleDelete}
              />
            )}
          </section>

          <section aria-label="Backup and export">
            <Card className="glass-card p-4 rounded-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex-1 min-w-48">
                  <h2 className="text-sm font-semibold">Backup and export</h2>
                  <p className="text-sm text-muted-foreground">
                    Your ledger lives in this browser. Download a backup to keep it safe or move
                    it to another device. Importing replaces the current ledger.
                  </p>
                </div>
                <Button variant="outline" className="rounded-xl gap-2" onClick={handleExportBackup}>
                  <Download className="w-4 h-4" /> Backup (JSON)
                </Button>
                <Button variant="outline" className="rounded-xl gap-2" onClick={handleExportCsv}>
                  <Download className="w-4 h-4" /> Export CSV
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl gap-2"
                  onClick={() => importInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4" /> Import Backup
                </Button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  aria-label="Import backup file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleImportFile(file);
                    e.target.value = '';
                  }}
                />
              </div>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Index;
