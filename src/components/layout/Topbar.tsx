import { Moon, Sun } from 'lucide-react';
import { Button } from '../ui/Button';
import { useStore } from '../../store/useStore';

export const Topbar = () => {
  const { darkMode, toggleDarkMode } = useStore();

  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 px-6 flex items-center justify-between z-30">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Welcome back
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Track your finances with ease
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={toggleDarkMode} className="!p-2">
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </Button>
      </div>
    </header>
  );
};
