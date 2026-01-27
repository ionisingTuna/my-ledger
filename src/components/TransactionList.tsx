import { format } from 'date-fns';
import { Trash2 } from 'lucide-react';
import { Transaction, Category } from '@/types/ledger';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

const categoryIcons: Record<Category, string> = {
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

const categoryLabels: Record<Category, string> = {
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

export function TransactionList({ transactions, onDelete }: TransactionListProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  if (transactions.length === 0) {
    return (
      <Card className="glass-card p-8 rounded-2xl text-center">
        <p className="text-muted-foreground">No transactions yet. Add your first one!</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction, index) => (
        <Card
          key={transaction.id}
          className="glass-card p-4 rounded-xl hover:shadow-lg transition-all duration-200 animate-slide-up group"
          style={{ animationDelay: `${index * 0.05}s` }}
        >
          <div className="flex items-center gap-4">
            {/* Category Icon */}
            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-2xl shrink-0">
              {categoryIcons[transaction.category]}
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium truncate">{transaction.description}</p>
                <Badge 
                  variant="outline" 
                  className={transaction.type === 'income' ? 'income-badge' : 'expense-badge'}
                >
                  {categoryLabels[transaction.category]}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {format(transaction.date, 'MMM d, yyyy')}
              </p>
            </div>

            {/* Amount */}
            <div className="text-right shrink-0">
              <p className={`font-bold font-mono text-lg ${
                transaction.type === 'income' ? 'text-success' : 'text-destructive'
              }`}>
                {transaction.type === 'income' ? '+' : '-'}
                {formatCurrency(transaction.amount)}
              </p>
            </div>

            {/* Delete Button */}
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
              onClick={() => onDelete(transaction.id)}
            >
              <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive transition-colors" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
