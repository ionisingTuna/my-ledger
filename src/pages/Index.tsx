import { BookOpen } from 'lucide-react';
import { useLedger } from '@/hooks/useLedger';
import { BalanceCard } from '@/components/BalanceCard';
import { TransactionList } from '@/components/TransactionList';
import { AddTransactionDialog } from '@/components/AddTransactionDialog';

const Index = () => {
  const { transactions, balance, totalIncome, totalExpenses, addTransaction, deleteTransaction } = useLedger();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">Ledger</h1>
            </div>
            <AddTransactionDialog onAdd={addTransaction} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-8">
          {/* Balance Overview */}
          <section>
            <BalanceCard 
              balance={balance}
              totalIncome={totalIncome}
              totalExpenses={totalExpenses}
            />
          </section>

          {/* Transactions */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recent Transactions</h2>
              <span className="text-sm text-muted-foreground">
                {transactions.length} total
              </span>
            </div>
            <TransactionList 
              transactions={transactions}
              onDelete={deleteTransaction}
            />
          </section>
        </div>
      </main>
    </div>
  );
};

export default Index;
