-- Create email_signatures table
CREATE TABLE IF NOT EXISTS public.email_signatures (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    content text NOT NULL,
    is_default boolean DEFAULT false,
    type text NOT NULL CHECK (type IN ('personal', 'company')),
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT email_signatures_pkey PRIMARY KEY (id),
    CONSTRAINT email_signatures_user_id_fkey FOREIGN KEY (user_id)
        REFERENCES auth.users (id) ON DELETE CASCADE
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.email_signatures ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own signatures" 
ON public.email_signatures
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own signatures" 
ON public.email_signatures
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own signatures" 
ON public.email_signatures
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own signatures" 
ON public.email_signatures
FOR DELETE USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS email_signatures_user_id_idx 
ON public.email_signatures (user_id);
