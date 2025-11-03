import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, Download, Calendar } from 'lucide-react';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import {
  calculateTotalIncome,
  calculateTotalExpense,
  calculateBalance,
  calculateCategoryTotals,
  calculateMonthlyTrend,
  filterTransactionsByDateRange,
  formatCurrency,
} from '../utils/calculations';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export const Dashboard = () => {
  const { transactions, accounts, dateRange, setDateRange } = useStore();

  const filteredTransactions = useMemo(
    () => filterTransactionsByDateRange(transactions, dateRange),
    [transactions, dateRange]
  );

  const totalIncome = useMemo(() => calculateTotalIncome(filteredTransactions), [filteredTransactions]);
  const totalExpense = useMemo(() => calculateTotalExpense(filteredTransactions), [filteredTransactions]);
  const balance = useMemo(() => calculateBalance(filteredTransactions), [filteredTransactions]);
  const totalAccountBalance = useMemo(
    () => accounts.reduce((sum, acc) => sum + Number(acc.initial_balance), 0) + balance,
    [accounts, balance]
  );

  const categoryTotals = useMemo(() => calculateCategoryTotals(filteredTransactions), [filteredTransactions]);
  const expenseCategories = categoryTotals.filter((c) => c.type === 'expense');
  const monthlyTrend = useMemo(() => calculateMonthlyTrend(transactions), [transactions]);

  const recentTransactions = useMemo(() => filteredTransactions.slice(0, 5), [filteredTransactions]);

  const downloadReport = () => {
    const csvContent = [
      ['Title', 'Amount', 'Type', 'Category', 'Account', 'Date'],
      ...filteredTransactions.map((t) => [
        t.title,
        t.amount,
        t.type,
        t.categories.name,
        t.accounts.name,
        t.date,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Overview of your financial health</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as 'all' | 'month' | 'week')}
            options={[
              { value: 'all', label: 'All Time' },
              { value: 'month', label: 'Last Month' },
              { value: 'week', label: 'Last Week' },
            ]}
          />
          <Button onClick={downloadReport} className="gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-teal-500 to-emerald-600 text-white border-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-teal-100 text-sm font-medium mb-1">Total Balance</p>
              <h3 className="text-3xl font-bold">{formatCurrency(totalAccountBalance)}</h3>
            </div>
            <div className="bg-white/20 p-3 rounded-xl">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
          <p className="text-teal-100 text-xs mt-4">Across all accounts</p>
        </Card>

        <Card hover>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Total Income</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalIncome)}</h3>
            </div>
            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-xl">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <p className="text-green-600 dark:text-green-400 text-sm mt-4 font-medium">
            {dateRange === 'all' ? 'All time' : dateRange === 'month' ? 'Last 30 days' : 'Last 7 days'}
          </p>
        </Card>

        <Card hover>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Total Expenses</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalExpense)}</h3>
            </div>
            <div className="bg-rose-100 dark:bg-rose-900/30 p-3 rounded-xl">
              <TrendingDown className="w-6 h-6 text-rose-600 dark:text-rose-400" />
            </div>
          </div>
          <p className="text-rose-600 dark:text-rose-400 text-sm mt-4 font-medium">
            {dateRange === 'all' ? 'All time' : dateRange === 'month' ? 'Last 30 days' : 'Last 7 days'}
          </p>
        </Card>

        <Card hover>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Net Change</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{formatCurrency(balance)}</h3>
            </div>
            <div className={`p-3 rounded-xl ${balance >= 0 ? 'bg-teal-100 dark:bg-teal-900/30' : 'bg-rose-100 dark:bg-rose-900/30'}`}>
              <Calendar className={`w-6 h-6 ${balance >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-rose-600 dark:text-rose-400'}`} />
            </div>
          </div>
          <p className={`text-sm mt-4 font-medium ${balance >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-rose-600 dark:text-rose-400'}`}>
            Income - Expenses
          </p>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
              <XAxis dataKey="month" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Legend />
              <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} name="Income" />
              <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={3} name="Expenses" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Spending by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={expenseCategories}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {expenseCategories.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Transactions</h3>
          <div className="space-y-3">
            {recentTransactions.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">No transactions yet</p>
            ) : (
              recentTransactions.map((transaction) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${transaction.categories.color}20` }}
                    >
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: transaction.categories.color }} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">{transaction.title}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {transaction.categories.name} • {new Date(transaction.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-bold text-lg ${
                        transaction.type === 'income'
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatCurrency(Number(transaction.amount))}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{transaction.accounts.name}</p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};
