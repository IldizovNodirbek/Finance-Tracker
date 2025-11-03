import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Sparkles, TrendingUp, AlertTriangle, Target, DollarSign } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  calculateTotalIncome,
  calculateTotalExpense,
  calculateCategoryTotals,
  formatCurrency,
} from '../utils/calculations';

interface Insight {
  id: string;
  type: 'success' | 'warning' | 'info' | 'tip';
  title: string;
  message: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const Insights = () => {
  const { transactions } = useStore();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [typingIndex, setTypingIndex] = useState<number | null>(null);

  const generateInsights = () => {
    setIsGenerating(true);
    setInsights([]);

    setTimeout(() => {
      const newInsights: Insight[] = [];

      const now = new Date();
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

      const thisMonthTransactions = transactions.filter((t) => {
        const date = new Date(t.date);
        return date >= thisMonth;
      });

      const lastMonthTransactions = transactions.filter((t) => {
        const date = new Date(t.date);
        return date >= lastMonth && date <= lastMonthEnd;
      });

      const thisMonthIncome = calculateTotalIncome(thisMonthTransactions);
      const thisMonthExpense = calculateTotalExpense(thisMonthTransactions);
      const lastMonthIncome = calculateTotalIncome(lastMonthTransactions);
      const lastMonthExpense = calculateTotalExpense(lastMonthTransactions);

      if (lastMonthExpense > 0) {
        const expenseChange = ((thisMonthExpense - lastMonthExpense) / lastMonthExpense) * 100;

        if (Math.abs(expenseChange) > 5) {
          if (expenseChange > 0) {
            newInsights.push({
              id: '1',
              type: 'warning',
              title: 'Spending Increase Alert',
              message: `Your spending increased by ${expenseChange.toFixed(1)}% compared to last month. You spent ${formatCurrency(
                thisMonthExpense - lastMonthExpense
              )} more. Consider reviewing your expenses to stay on track.`,
              icon: AlertTriangle,
            });
          } else {
            newInsights.push({
              id: '2',
              type: 'success',
              title: 'Great Job on Spending!',
              message: `You reduced your spending by ${Math.abs(expenseChange).toFixed(1)}% this month! You saved ${formatCurrency(
                lastMonthExpense - thisMonthExpense
              )} compared to last month. Keep up the excellent work!`,
              icon: TrendingUp,
            });
          }
        }
      }

      if (lastMonthIncome > 0) {
        const incomeChange = ((thisMonthIncome - lastMonthIncome) / lastMonthIncome) * 100;

        if (Math.abs(incomeChange) > 5) {
          if (incomeChange > 0) {
            newInsights.push({
              id: '3',
              type: 'success',
              title: 'Income Growth',
              message: `Your income increased by ${incomeChange.toFixed(1)}% this month! That's an additional ${formatCurrency(
                thisMonthIncome - lastMonthIncome
              )}. Great progress!`,
              icon: DollarSign,
            });
          } else {
            newInsights.push({
              id: '4',
              type: 'info',
              title: 'Income Decreased',
              message: `Your income decreased by ${Math.abs(incomeChange).toFixed(1)}% this month. You earned ${formatCurrency(
                lastMonthIncome - thisMonthIncome
              )} less than last month.`,
              icon: AlertTriangle,
            });
          }
        }
      }

      const categoryTotals = calculateCategoryTotals(thisMonthTransactions);
      const topExpenseCategory = categoryTotals
        .filter((c) => c.type === 'expense')
        .sort((a, b) => b.value - a.value)[0];

      if (topExpenseCategory && thisMonthExpense > 0) {
        const percentage = (topExpenseCategory.value / thisMonthExpense) * 100;
        if (percentage > 30) {
          newInsights.push({
            id: '5',
            type: 'warning',
            title: 'High Category Spending',
            message: `${percentage.toFixed(0)}% of your expenses this month (${formatCurrency(
              topExpenseCategory.value
            )}) went to ${topExpenseCategory.name}. Consider setting a budget limit for this category.`,
            icon: Target,
          });
        } else {
          newInsights.push({
            id: '6',
            type: 'info',
            title: 'Spending Distribution',
            message: `Your highest expense category is ${topExpenseCategory.name} at ${formatCurrency(
              topExpenseCategory.value
            )}, representing ${percentage.toFixed(0)}% of total spending. Your spending is well distributed.`,
            icon: Target,
          });
        }
      }

      const savingsRate = thisMonthIncome > 0 ? ((thisMonthIncome - thisMonthExpense) / thisMonthIncome) * 100 : 0;

      if (savingsRate > 20) {
        newInsights.push({
          id: '7',
          type: 'success',
          title: 'Excellent Savings Rate',
          message: `You're saving ${savingsRate.toFixed(1)}% of your income this month! That's ${formatCurrency(
            thisMonthIncome - thisMonthExpense
          )}. You're building great financial habits!`,
          icon: Sparkles,
        });
      } else if (savingsRate > 0) {
        newInsights.push({
          id: '8',
          type: 'tip',
          title: 'Improve Your Savings',
          message: `Your current savings rate is ${savingsRate.toFixed(1)}%. Financial experts recommend saving at least 20% of your income. Try to reduce non-essential expenses to boost your savings.`,
          icon: Lightbulb,
        });
      } else if (savingsRate < 0) {
        newInsights.push({
          id: '9',
          type: 'warning',
          title: 'Spending Exceeds Income',
          message: `You're spending ${formatCurrency(Math.abs(thisMonthIncome - thisMonthExpense))} more than you earn this month. Review your expenses and create a budget to get back on track.`,
          icon: AlertTriangle,
        });
      }

      if (transactions.length >= 30) {
        const avgDailyExpense = thisMonthExpense / new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        newInsights.push({
          id: '10',
          type: 'info',
          title: 'Daily Spending Average',
          message: `Your average daily spending this month is ${formatCurrency(avgDailyExpense)}. Stay mindful of daily expenses as they add up quickly!`,
          icon: DollarSign,
        });
      }

      if (newInsights.length === 0) {
        newInsights.push({
          id: '11',
          type: 'tip',
          title: 'Keep Tracking',
          message: `You're doing great! Keep adding transactions to get personalized insights about your spending patterns and financial health.`,
          icon: Lightbulb,
        });
      }

      setInsights(newInsights);
      setIsGenerating(false);

      newInsights.forEach((_, index) => {
        setTimeout(() => {
          setTypingIndex(index);
        }, index * 800);
      });
    }, 1500);
  };

  const iconColorMap = {
    success: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30',
    warning: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30',
    info: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30',
    tip: 'text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-900/30',
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AI Insights</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Get personalized financial recommendations</p>
        </div>
        <Button onClick={generateInsights} disabled={isGenerating} className="gap-2">
          <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
          {isGenerating ? 'Analyzing...' : 'Generate Insights'}
        </Button>
      </div>

      {insights.length === 0 && !isGenerating && (
        <Card className="text-center py-12">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center">
              <Lightbulb className="w-10 h-10 text-white" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Ready for Insights?</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
            Click the button above to analyze your financial data and receive personalized recommendations to improve your financial health.
          </p>
        </Card>
      )}

      {isGenerating && (
        <Card className="text-center py-12">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center animate-pulse">
              <Sparkles className="w-10 h-10 text-white animate-spin" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Analyzing Your Data...</h3>
          <p className="text-gray-500 dark:text-gray-400">
            Processing your transactions and generating personalized insights
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
          {insights.map((insight, index) => {
            const Icon = insight.icon;
            const isTyping = typingIndex === index;

            return (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <Card hover className="relative overflow-hidden">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColorMap[insight.type]}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{insight.title}</h3>
                      <motion.p
                        className="text-gray-600 dark:text-gray-400 leading-relaxed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isTyping ? [0, 1] : 1 }}
                        transition={{ duration: 0.5 }}
                      >
                        {insight.message}
                      </motion.p>
                    </div>
                  </div>
                  {isTyping && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-emerald-500"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.8 }}
                      style={{ transformOrigin: 'left' }}
                    />
                  )}
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
