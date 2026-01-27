import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface BalanceCardProps {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
}

export function BalanceCard({ balance, totalIncome, totalExpenses }: BalanceCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Total Balance */}
      <Card className="balance-card p-6 rounded-2xl col-span-full md:col-span-1 animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-primary-foreground/20">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium opacity-90">Total Balance</span>
        </div>
        <p className="text-3xl font-bold tracking-tight font-mono">
          {formatCurrency(balance)}
        </p>
      </Card>

      {/* Income */}
      <Card className="glass-card p-6 rounded-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-success/10">
            <TrendingUp className="w-5 h-5 text-success" />
          </div>
          <span className="text-sm font-medium text-muted-foreground">Income</span>
        </div>
        <p className="text-2xl font-bold tracking-tight font-mono text-success">
          +{formatCurrency(totalIncome)}
        </p>
      </Card>

      {/* Expenses */}
      <Card className="glass-card p-6 rounded-2xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-destructive/10">
            <TrendingDown className="w-5 h-5 text-destructive" />
          </div>
          <span className="text-sm font-medium text-muted-foreground">Expenses</span>
        </div>
        <p className="text-2xl font-bold tracking-tight font-mono text-destructive">
          -{formatCurrency(totalExpenses)}
        </p>
      </Card>
    </div>
  );
}
