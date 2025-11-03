import { LayoutDashboard, ArrowLeftRight, FolderOpen, Wallet, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/useStore';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
  { id: 'accounts', label: 'Accounts', icon: Wallet },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
];

export const Sidebar = () => {
  const { currentPage, setCurrentPage } = useStore();

  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 p-6 flex flex-col z-40"
    >
      <div className="mb-8">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-500 to-emerald-500 bg-clip-text text-transparent">
          Finance Tracker
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your money</p>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <motion.button
              key={item.id}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/30'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
        <p className="text-xs text-gray-400 dark:text-gray-600">
          © 2025 Finance Tracker
        </p>
      </div>
    </motion.aside>
  );
};
