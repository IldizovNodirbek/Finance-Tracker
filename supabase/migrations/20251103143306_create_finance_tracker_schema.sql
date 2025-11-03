/*
  # Finance Tracker Database Schema

  ## Overview
  Creates a complete database structure for a personal finance tracking application with accounts, categories, and transactions.

  ## New Tables
  
  ### `accounts`
  User financial accounts (bank accounts, cash, credit cards, etc.)
  - `id` (uuid, primary key) - Unique account identifier
  - `name` (text) - Account name (e.g., "Chase Checking")
  - `type` (text) - Account type (checking, savings, cash, credit_card)
  - `initial_balance` (numeric) - Starting balance when account was created
  - `currency` (text) - Currency code (e.g., "USD")
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `categories`
  Transaction categories for organizing income and expenses
  - `id` (uuid, primary key) - Unique category identifier
  - `name` (text) - Category name (e.g., "Dining", "Salary")
  - `type` (text) - Category type (income or expense)
  - `color` (text) - Hex color code for UI display
  - `icon` (text) - Icon identifier for UI display
  - `created_at` (timestamptz) - Category creation timestamp

  ### `transactions`
  Individual financial transactions
  - `id` (uuid, primary key) - Unique transaction identifier
  - `title` (text) - Transaction description
  - `amount` (numeric) - Transaction amount (always positive)
  - `type` (text) - Transaction type (income or expense)
  - `category_id` (uuid, foreign key) - References categories table
  - `account_id` (uuid, foreign key) - References accounts table
  - `date` (date) - Transaction date
  - `description` (text, optional) - Additional transaction notes
  - `created_at` (timestamptz) - Transaction creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on all tables
  - All tables are publicly accessible for this demo (no authentication required)
  - In production, these should be restricted to authenticated users

  ## Indexes
  - Index on transactions.date for efficient date-based queries
  - Index on transactions.category_id for category filtering
  - Index on transactions.account_id for account filtering
*/

-- Create accounts table
CREATE TABLE IF NOT EXISTS accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('checking', 'savings', 'cash', 'credit_card', 'investment')),
  initial_balance numeric(12, 2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  color text NOT NULL DEFAULT '#6366f1',
  icon text NOT NULL DEFAULT 'circle',
  created_at timestamptz DEFAULT now()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  amount numeric(12, 2) NOT NULL CHECK (amount > 0),
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
  date date NOT NULL DEFAULT CURRENT_DATE,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);

-- Enable Row Level Security
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (demo purposes)
-- In production, replace 'true' with proper authentication checks
CREATE POLICY "Allow public read access to accounts"
  ON accounts FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to accounts"
  ON accounts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to accounts"
  ON accounts FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from accounts"
  ON accounts FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to categories"
  ON categories FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to categories"
  ON categories FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to categories"
  ON categories FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from categories"
  ON categories FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to transactions"
  ON transactions FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to transactions"
  ON transactions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to transactions"
  ON transactions FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from transactions"
  ON transactions FOR DELETE
  USING (true);

-- Insert default categories
INSERT INTO categories (name, type, color, icon) VALUES
  ('Salary', 'income', '#10b981', 'banknote'),
  ('Freelance', 'income', '#06b6d4', 'briefcase'),
  ('Investments', 'income', '#8b5cf6', 'trending-up'),
  ('Other Income', 'income', '#84cc16', 'plus-circle'),
  ('Groceries', 'expense', '#ef4444', 'shopping-cart'),
  ('Dining', 'expense', '#f97316', 'utensils'),
  ('Transportation', 'expense', '#eab308', 'car'),
  ('Housing', 'expense', '#ec4899', 'home'),
  ('Utilities', 'expense', '#6366f1', 'zap'),
  ('Entertainment', 'expense', '#a855f7', 'film'),
  ('Healthcare', 'expense', '#14b8a6', 'heart-pulse'),
  ('Shopping', 'expense', '#f43f5e', 'shopping-bag'),
  ('Education', 'expense', '#3b82f6', 'graduation-cap'),
  ('Other Expense', 'expense', '#64748b', 'minus-circle')
ON CONFLICT DO NOTHING;

-- Insert default accounts
INSERT INTO accounts (name, type, initial_balance, currency) VALUES
  ('Cash', 'cash', 500.00, 'USD'),
  ('Checking Account', 'checking', 2500.00, 'USD'),
  ('Savings Account', 'savings', 10000.00, 'USD'),
  ('Credit Card', 'credit_card', 0.00, 'USD')
ON CONFLICT DO NOTHING;