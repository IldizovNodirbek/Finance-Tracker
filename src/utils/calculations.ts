import type { TransactionWithDetails } from '../lib/database.types';

export const calculateTotalIncome = (transactions: TransactionWithDetails[]): number => {
  return transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
};

export const calculateTotalExpense = (transactions: TransactionWithDetails[]): number => {
  return transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
};

export const calculateBalance = (transactions: TransactionWithDetails[]): number => {
  return calculateTotalIncome(transactions) - calculateTotalExpense(transactions);
};

export const calculateCategoryTotals = (
  transactions: TransactionWithDetails[]
): { name: string; value: number; color: string; type: 'income' | 'expense' }[] => {
  const categoryMap = new Map<
    string,
    { name: string; value: number; color: string; type: 'income' | 'expense' }
  >();

  transactions.forEach((t) => {
    const key = t.category_id;
    if (categoryMap.has(key)) {
      const existing = categoryMap.get(key)!;
      categoryMap.set(key, { ...existing, value: existing.value + Number(t.amount) });
    } else {
      categoryMap.set(key, {
        name: t.categories.name,
        value: Number(t.amount),
        color: t.categories.color,
        type: t.categories.type,
      });
    }
  });

  return Array.from(categoryMap.values()).sort((a, b) => b.value - a.value);
};

export const calculateMonthlyTrend = (
  transactions: TransactionWithDetails[],
  months: number = 6
): { month: string; income: number; expense: number }[] => {
  const now = new Date();
  const monthData: { month: string; income: number; expense: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    const monthTransactions = transactions.filter((t) => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
    });

    monthData.push({
      month: monthKey,
      income: calculateTotalIncome(monthTransactions),
      expense: calculateTotalExpense(monthTransactions),
    });
  }

  return monthData;
};

export const filterTransactionsByDateRange = (
  transactions: TransactionWithDetails[],
  range: 'all' | 'month' | 'week'
): TransactionWithDetails[] => {
  if (range === 'all') return transactions;

  const now = new Date();
  const startDate = new Date();

  if (range === 'month') {
    startDate.setMonth(now.getMonth() - 1);
  } else if (range === 'week') {
    startDate.setDate(now.getDate() - 7);
  }

  return transactions.filter((t) => new Date(t.date) >= startDate);
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
