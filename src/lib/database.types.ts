export interface Database {
  public: {
    Tables: {
      accounts: {
        Row: {
          id: string;
          name: string;
          type: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment';
          initial_balance: number;
          currency: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment';
          initial_balance?: number;
          currency?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          type?: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment';
          initial_balance?: number;
          currency?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          type: 'income' | 'expense';
          color: string;
          icon: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type: 'income' | 'expense';
          color?: string;
          icon?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          type?: 'income' | 'expense';
          color?: string;
          icon?: string;
          created_at?: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          title: string;
          amount: number;
          type: 'income' | 'expense';
          category_id: string;
          account_id: string;
          date: string;
          description: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          amount: number;
          type: 'income' | 'expense';
          category_id: string;
          account_id: string;
          date?: string;
          description?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          amount?: number;
          type?: 'income' | 'expense';
          category_id?: string;
          account_id?: string;
          date?: string;
          description?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type Account = Database['public']['Tables']['accounts']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Transaction = Database['public']['Tables']['transactions']['Row'];

export type TransactionWithDetails = Transaction & {
  categories: Category;
  accounts: Account;
};
