import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Wallet, CreditCard, Banknote, PiggyBank, TrendingUp } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { formatCurrency } from '../utils/calculations';
import type { Account } from '../lib/database.types';

interface AccountFormData {
  name: string;
  type: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment';
  initial_balance: string;
  currency: string;
}

const accountTypeIcons = {
  checking: Wallet,
  savings: PiggyBank,
  cash: Banknote,
  credit_card: CreditCard,
  investment: TrendingUp,
};

const accountTypeColors = {
  checking: '#3b82f6',
  savings: '#10b981',
  cash: '#84cc16',
  credit_card: '#f97316',
  investment: '#8b5cf6',
};

export const Accounts = () => {
  const { accounts, transactions, addAccount, updateAccount, deleteAccount } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  const [formData, setFormData] = useState<AccountFormData>({
    name: '',
    type: 'checking',
    initial_balance: '',
    currency: 'USD',
  });

  const [errors, setErrors] = useState<Partial<AccountFormData>>({});

  const accountsWithBalance = useMemo(() => {
    return accounts.map((account) => {
      const accountTransactions = transactions.filter((t) => t.account_id === account.id);
      const income = accountTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const expense = accountTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const currentBalance = Number(account.initial_balance) + income - expense;

      return {
        ...account,
        currentBalance,
      };
    });
  }, [accounts, transactions]);

  const openModal = (account?: Account) => {
    if (account) {
      setEditingAccount(account);
      setFormData({
        name: account.name,
        type: account.type,
        initial_balance: String(account.initial_balance),
        currency: account.currency,
      });
    } else {
      setEditingAccount(null);
      setFormData({
        name: '',
        type: 'checking',
        initial_balance: '',
        currency: 'USD',
      });
    }
    setErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAccount(null);
    setFormData({
      name: '',
      type: 'checking',
      initial_balance: '',
      currency: 'USD',
    });
    setErrors({});
  };

  const validate = (): boolean => {
    const newErrors: Partial<AccountFormData> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.initial_balance || isNaN(Number(formData.initial_balance))) {
      newErrors.initial_balance = 'Valid balance is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const accountData = {
      name: formData.name.trim(),
      type: formData.type,
      initial_balance: Number(formData.initial_balance),
      currency: formData.currency,
    };

    if (editingAccount) {
      await updateAccount(editingAccount.id, accountData);
    } else {
      await addAccount(accountData);
    }

    closeModal();
  };

  const handleDelete = async (id: string) => {
    const usedInTransactions = transactions.some((t) => t.account_id === id);

    if (usedInTransactions) {
      alert('Cannot delete account that has transactions. Please delete or reassign those transactions first.');
      return;
    }

    if (window.confirm('Are you sure you want to delete this account?')) {
      await deleteAccount(id);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Accounts</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your financial accounts</p>
        </div>
        <Button onClick={() => openModal()} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Account
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accountsWithBalance.map((account) => {
          const Icon = accountTypeIcons[account.type];
          const color = accountTypeColors[account.type];

          return (
            <Card key={account.id} hover className="relative group">
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <Icon className="w-7 h-7" style={{ color }} />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="sm" onClick={() => openModal(account)} className="!p-1.5">
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(account.id)} className="!p-1.5 text-rose-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{account.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 capitalize">
                {account.type.replace('_', ' ')}
              </p>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Current Balance</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(account.currentBalance)}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Initial</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {formatCurrency(Number(account.initial_balance))}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-gray-500 dark:text-gray-400">Change</span>
                  <span
                    className={`font-medium ${
                      account.currentBalance - Number(account.initial_balance) >= 0
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {account.currentBalance - Number(account.initial_balance) >= 0 ? '+' : ''}
                    {formatCurrency(account.currentBalance - Number(account.initial_balance))}
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingAccount ? 'Edit Account' : 'Add Account'}
        maxWidth="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Account Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
            placeholder="e.g., Chase Checking"
          />

          <Select
            label="Account Type"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as AccountFormData['type'] })}
            options={[
              { value: 'checking', label: 'Checking Account' },
              { value: 'savings', label: 'Savings Account' },
              { value: 'cash', label: 'Cash' },
              { value: 'credit_card', label: 'Credit Card' },
              { value: 'investment', label: 'Investment' },
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Initial Balance"
              type="number"
              step="0.01"
              value={formData.initial_balance}
              onChange={(e) => setFormData({ ...formData, initial_balance: e.target.value })}
              error={errors.initial_balance}
              placeholder="0.00"
            />

            <Select
              label="Currency"
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              options={[
                { value: 'USD', label: 'USD' },
                { value: 'EUR', label: 'EUR' },
                { value: 'GBP', label: 'GBP' },
                { value: 'JPY', label: 'JPY' },
              ]}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingAccount ? 'Update' : 'Add'} Account
            </Button>
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};
