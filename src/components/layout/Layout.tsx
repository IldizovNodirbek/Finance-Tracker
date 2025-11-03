import { ReactNode, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useStore } from '../../store/useStore';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { darkMode, fetchAccounts, fetchCategories, fetchTransactions } = useStore();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    fetchAccounts();
    fetchCategories();
    fetchTransactions();
  }, [fetchAccounts, fetchCategories, fetchTransactions]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <Topbar />
      <main className="ml-64 pt-16 p-6">
        {children}
      </main>
    </div>
  );
};
