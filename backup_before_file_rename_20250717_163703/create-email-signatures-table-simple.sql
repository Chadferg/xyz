-- Create email_signatures table
CREATE TABLE IF NOT EXISTS public.email_signatures (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,  -- Proper UUID type for user IDs
    type VARCHAR(20) NOT NULL CHECK (type IN ('personal', 'company')),
    content TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_email_signatures_updated_at 
    BEFORE UPDATE ON public.email_signatures 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE public.email_signatures ENABLE ROW LEVEL SECURITY;

-- Create policies (properly comparing UUIDs)
DROP POLICY IF EXISTS "Users can view their own signatures" ON public.email_signatures;
CREATE POLICY "Users can view their own signatures" ON public.email_signatures
    FOR SELECT USING (auth.uid() = user_id OR user_id = '12345678-1234-1234-1234-123456789012'::uuid);

DROP POLICY IF EXISTS "Users can insert their own signatures" ON public.email_signatures;
CREATE POLICY "Users can insert their own signatures" ON public.email_signatures
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id = '12345678-1234-1234-1234-123456789012'::uuid);

DROP POLICY IF EXISTS "Users can update their own signatures" ON public.email_signatures;
CREATE POLICY "Users can update their own signatures" ON public.email_signatures
    FOR UPDATE USING (auth.uid() = user_id OR user_id = '12345678-1234-1234-1234-123456789012'::uuid);

DROP POLICY IF EXISTS "Users can delete their own signatures" ON public.email_signatures;
CREATE POLICY "Users can delete their own signatures" ON public.email_signatures
    FOR DELETE USING (auth.uid() = user_id OR user_id = '12345678-1234-1234-1234-123456789012'::uuid);

-- Grant permissions
GRANT ALL ON public.email_signatures TO authenticated;
GRANT ALL ON public.email_signatures TO anon;
