-- Financial Dashboard Tables
-- SQL schema for storing financial transaction data

-- Table: financial_transactions
-- Stores all financial transactions (income and expenses)
CREATE TABLE IF NOT EXISTS financial_transactions (
    id BIGSERIAL PRIMARY KEY,
    transaction_id UUID DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    type VARCHAR(10) CHECK (type IN ('income', 'expense')) NOT NULL,
    category VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    user_id UUID REFERENCES auth.users(id)
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_financial_transactions_date ON financial_transactions(date);
CREATE INDEX IF NOT EXISTS idx_financial_transactions_type ON financial_transactions(type);
CREATE INDEX IF NOT EXISTS idx_financial_transactions_category ON financial_transactions(category);
CREATE INDEX IF NOT EXISTS idx_financial_transactions_user_id ON financial_transactions(user_id);

-- Table: financial_categories
-- Stores predefined categories for transactions
CREATE TABLE IF NOT EXISTS financial_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(10) CHECK (type IN ('income', 'expense')) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories
INSERT INTO financial_categories (name, type, description) VALUES
    ('salary', 'income', 'Regular salary payments'),
    ('freelance', 'income', 'Freelance work income'),
    ('investment', 'income', 'Investment returns'),
    ('rent', 'expense', 'Property rental payments'),
    ('utilities', 'expense', 'Utilities (electricity, water, gas)'),
    ('groceries', 'expense', 'Food and grocery purchases'),
    ('transportation', 'expense', 'Transportation costs'),
    ('entertainment', 'expense', 'Entertainment and leisure'),
    ('healthcare', 'expense', 'Medical and healthcare expenses'),
    ('other', 'expense', 'Other miscellaneous expenses')
ON CONFLICT (name) DO NOTHING;

-- Table: financial_reports
-- Stores generated financial reports
CREATE TABLE IF NOT EXISTS financial_reports (
    id BIGSERIAL PRIMARY KEY,
    report_id UUID DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    title VARCHAR(255) NOT NULL,
    period_start DATE,
    period_end DATE,
    total_income DECIMAL(12, 2),
    total_expenses DECIMAL(12, 2),
    net_balance DECIMAL(12, 2),
    report_data JSONB,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_archived BOOLEAN DEFAULT false
);

-- Indexes for reports
CREATE INDEX IF NOT EXISTS idx_financial_reports_user_id ON financial_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_financial_reports_generated_at ON financial_reports(generated_at);
CREATE INDEX IF NOT EXISTS idx_financial_reports_period ON financial_reports(period_start, period_end);

-- Table: financial_settings
-- Stores user-specific financial settings
CREATE TABLE IF NOT EXISTS financial_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) UNIQUE,
    currency VARCHAR(3) DEFAULT 'ZAR',
    default_income_category VARCHAR(50) DEFAULT 'salary',
    default_expense_category VARCHAR(50) DEFAULT 'other',
    monthly_budget DECIMAL(12, 2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for financial_transactions
CREATE POLICY "Users can view their own transactions" 
    ON financial_transactions FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transactions" 
    ON financial_transactions FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions" 
    ON financial_transactions FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions" 
    ON financial_transactions FOR DELETE 
    USING (auth.uid() = user_id);

-- RLS Policies for financial_reports
CREATE POLICY "Users can view their own reports" 
    ON financial_reports FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reports" 
    ON financial_reports FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reports" 
    ON financial_reports FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reports" 
    ON financial_reports FOR DELETE 
    USING (auth.uid() = user_id);

-- RLS Policies for financial_settings
CREATE POLICY "Users can view their own settings" 
    ON financial_settings FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own settings" 
    ON financial_settings FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings" 
    ON financial_settings FOR UPDATE 
    USING (auth.uid() = user_id);

-- RLS Policy for financial_categories (public read-only)
CREATE POLICY "Anyone can view categories" 
    ON financial_categories FOR SELECT 
    USING (true);

-- Grant necessary permissions
GRANT ALL ON financial_transactions TO authenticated;
GRANT ALL ON financial_categories TO authenticated;
GRANT ALL ON financial_reports TO authenticated;
GRANT ALL ON financial_settings TO authenticated;
GRANT ALL ON financial_transactions_id_seq TO authenticated;
GRANT ALL ON financial_categories_id_seq TO authenticated;
GRANT ALL ON financial_reports_id_seq TO authenticated;
GRANT ALL ON financial_settings_id_seq TO authenticated;

-- Grant usage on auth schema for UUID functions
GRANT USAGE ON SCHEMA auth TO authenticated;
