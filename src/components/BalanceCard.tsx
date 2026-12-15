import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatCurrency } from '@/lib/format';
import type { MonthTotals } from '@/lib/ledger-io';

interface BalanceCardProps {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  /** Totals for the current calendar month. */
  month: MonthTotals;
  monthLabel: string;
}

export function BalanceCard({ balance, totalIncome, totalExpenses, month, monthLabel }: BalanceCardProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="balance-card p-6 rounded-2xl col-span-full md:col-span-1 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-primary-foreground/20">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium opacity-90">Total Balance (all time)</span>
          </div>
          <p className="text-3xl font-bold tracking-tight font-mono">
            {formatCurrency(balance)}
          </p>
        </Card>

        <Card className="glass-card p-6 rounded-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-success/10">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">Income (all time)</span>
          </div>
          <p className="text-2xl font-bold tracking-tight font-mono text-success">
            +{formatCurrency(totalIncome)}
          </p>
        </Card>

        <Card className="glass-card p-6 rounded-2xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-destructive/10">
              <TrendingDown className="w-5 h-5 text-destructive" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">Expenses (all time)</span>
          </div>
          <p className="text-2xl font-bold tracking-tight font-mono text-destructive">
            -{formatCurrency(totalExpenses)}
          </p>
        </Card>
      </div>

      <Card className="glass-card px-4 py-3 rounded-2xl">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          <span className="font-semibold">{monthLabel}</span>
          <span className="text-muted-foreground">
            Income{' '}
            <span className="font-mono font-medium text-success">+{formatCurrency(month.income)}</span>
          </span>
          <span className="text-muted-foreground">
            Expenses{' '}
            <span className="font-mono font-medium text-destructive">-{formatCurrency(month.expenses)}</span>
          </span>
          <span className="text-muted-foreground">
            Net{' '}
            <span className={`font-mono font-medium ${month.net >= 0 ? 'text-success' : 'text-destructive'}`}>
              {month.net >= 0 ? '+' : '-'}
              {formatCurrency(Math.abs(month.net))}
            </span>
          </span>
        </div>
      </Card>
    </div>
  );
}
