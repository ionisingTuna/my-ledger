import { useMemo } from 'react';
import { format } from 'date-fns';
import { Pencil, Trash2 } from 'lucide-react';
import type { Transaction } from '@/types/ledger';
import { categoryIcons, categoryLabels } from '@/lib/categories';
import { formatCurrency, roundToCents } from '@/lib/format';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

interface MonthGroup {
  key: string;
  label: string;
  net: number;
  items: Transaction[];
}

function groupByMonth(transactions: Transaction[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const t of transactions) {
    const key = `${t.date.getFullYear()}-${t.date.getMonth()}`;
    let group = groups[groups.length - 1];
    if (!group || group.key !== key) {
      group = { key, label: format(t.date, 'MMMM yyyy'), net: 0, items: [] };
      groups.push(group);
    }
    group.items.push(t);
    group.net = roundToCents(group.net + (t.type === 'income' ? t.amount : -t.amount));
  }
  return groups;
}

export function TransactionList({ transactions, onEdit, onDelete }: TransactionListProps) {
  const groups = useMemo(() => groupByMonth(transactions), [transactions]);

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.key} aria-label={group.label}>
          <div className="flex items-baseline justify-between mb-2 px-1">
            <h3 className="text-sm font-semibold text-muted-foreground">{group.label}</h3>
            <span className="text-sm text-muted-foreground">
              Net{' '}
              <span className={`font-mono font-medium ${group.net >= 0 ? 'text-success' : 'text-destructive'}`}>
                {group.net >= 0 ? '+' : '-'}
                {formatCurrency(Math.abs(group.net))}
              </span>
            </span>
          </div>
          <div className="space-y-2">
            {group.items.map((transaction) => (
              <Card key={transaction.id} className="glass-card p-3 sm:p-4 rounded-xl">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div
                    className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center text-xl shrink-0"
                    aria-hidden="true"
                  >
                    {categoryIcons[transaction.category]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-medium truncate">{transaction.description}</p>
                      <Badge
                        variant="outline"
                        className={`hidden sm:inline-flex ${transaction.type === 'income' ? 'income-badge' : 'expense-badge'}`}
                      >
                        {categoryLabels[transaction.category]}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {format(transaction.date, 'MMM d, yyyy')}
                      <span className="sm:hidden"> · {categoryLabels[transaction.category]}</span>
                    </p>
                  </div>

                  <p
                    className={`font-bold font-mono text-base sm:text-lg shrink-0 ${
                      transaction.type === 'income' ? 'text-success' : 'text-destructive'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>

                  <div className="flex shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11"
                      aria-label={`Edit ${transaction.description}`}
                      title="Edit"
                      onClick={() => onEdit(transaction)}
                    >
                      <Pencil className="w-4 h-4 text-muted-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11"
                      aria-label={`Delete ${transaction.description}`}
                      title="Delete"
                      onClick={() => onDelete(transaction)}
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
