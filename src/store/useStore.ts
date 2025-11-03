import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Account, Category, Transaction, TransactionWithDetails } from '../lib/database.types';

interface FinanceState {
  accounts: Account[];
  categories: Category[];
  transactions: TransactionWithDetails[];
  isLoading: boolean;
  currentPage: string;
  darkMode: boolean;
  dateRange: 'all' | 'month' | 'week';

  setCurrentPage: (page: string) => void;
  toggleDarkMode: () => void;
  setDateRange: (range: 'all' | 'month' | 'week') => void;

  fetchAccounts: () => Promise<void>;
  addAccount: (account: Omit<Account, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateAccount: (id: string, account: Partial<Account>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;

  fetchCategories: () => Promise<void>;
  addCategory: (category: Omit<Category, 'id' | 'created_at'>) => Promise<void>;
  updateCategory: (id: string, category: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  fetchTransactions: () => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
}

export const useStore = create<FinanceState>((set, get) => ({
  accounts: [],
  categories: [],
  transactions: [],
  isLoading: false,
  currentPage: 'dashboard',
  darkMode: localStorage.getItem('darkMode') === 'true',
  dateRange: 'all',

  setCurrentPage: (page) => set({ currentPage: page }),

  toggleDarkMode: () => {
    const newDarkMode = !get().darkMode;
    localStorage.setItem('darkMode', String(newDarkMode));
    set({ darkMode: newDarkMode });
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  setDateRange: (range) => set({ dateRange: range }),

  fetchAccounts: async () => {
    set({ isLoading: true });
    const { data, error } = await supabase.from('accounts').select('*').order('created_at', { ascending: false });
    if (!error && data) {
      set({ accounts: data });
    }
    set({ isLoading: false });
  },

  addAccount: async (account) => {
    const { data, error } = await supabase.from('accounts').insert([account]).select().single();
    if (!error && data) {
      set({ accounts: [data, ...get().accounts] });
    }
  },

  updateAccount: async (id, account) => {
    const { data, error } = await supabase
      .from('accounts')
      .update({ ...account, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      set({ accounts: get().accounts.map((a) => (a.id === id ? data : a)) });
    }
  },

  deleteAccount: async (id) => {
    const { error } = await supabase.from('accounts').delete().eq('id', id);
    if (!error) {
      set({ accounts: get().accounts.filter((a) => a.id !== id) });
    }
  },

  fetchCategories: async () => {
    set({ isLoading: true });
    const { data, error } = await supabase.from('categories').select('*').order('name', { ascending: true });
    if (!error && data) {
      set({ categories: data });
    }
    set({ isLoading: false });
  },

  addCategory: async (category) => {
    const { data, error } = await supabase.from('categories').insert([category]).select().single();
    if (!error && data) {
      set({ categories: [...get().categories, data].sort((a, b) => a.name.localeCompare(b.name)) });
    }
  },

  updateCategory: async (id, category) => {
    const { data, error } = await supabase.from('categories').update(category).eq('id', id).select().single();
    if (!error && data) {
      set({ categories: get().categories.map((c) => (c.id === id ? data : c)) });
    }
  },

  deleteCategory: async (id) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (!error) {
      set({ categories: get().categories.filter((c) => c.id !== id) });
    }
  },

  fetchTransactions: async () => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from('transactions')
      .select('*, categories(*), accounts(*)')
      .order('date', { ascending: false });
    if (!error && data) {
      set({ transactions: data as TransactionWithDetails[] });
    }
    set({ isLoading: false });
  },

  addTransaction: async (transaction) => {
    const { data, error } = await supabase.from('transactions').insert([transaction]).select('*, categories(*), accounts(*)').single();
    if (!error && data) {
      set({ transactions: [data as TransactionWithDetails, ...get().transactions] });
    }
  },

  updateTransaction: async (id, transaction) => {
    const { data, error } = await supabase
      .from('transactions')
      .update({ ...transaction, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*, categories(*), accounts(*)')
      .single();
    if (!error && data) {
      set({ transactions: get().transactions.map((t) => (t.id === id ? (data as TransactionWithDetails) : t)) });
    }
  },

  deleteTransaction: async (id) => {
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (!error) {
      set({ transactions: get().transactions.filter((t) => t.id !== id) });
    }
  },
}));
