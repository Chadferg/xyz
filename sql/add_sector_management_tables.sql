-- Create the sectors table
CREATE TABLE IF NOT EXISTS public.sectors (
    sector_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sector_name VARCHAR(255) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    page_number_prefix_start INTEGER NOT NULL,
    page_number_prefix_end INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Add sector_id to the chatbots table
ALTER TABLE public.chatbots
ADD COLUMN IF NOT EXISTS sector_id UUID;

-- Add foreign key constraint to chatbots table
ALTER TABLE public.chatbots
ADD CONSTRAINT fk_sector_id
FOREIGN KEY (sector_id) REFERENCES public.sectors(sector_id)
ON DELETE SET NULL; -- Or CASCADE, depending on desired behavior

-- Add sector_id to the modal_configurations table
ALTER TABLE public.modal_configurations
ADD COLUMN IF NOT EXISTS sector_id UUID;

-- Add foreign key constraint to modal_configurations table
ALTER TABLE public.modal_configurations
ADD CONSTRAINT fk_modal_sector_id
FOREIGN KEY (sector_id) REFERENCES public.sectors(sector_id)
ON DELETE SET NULL; -- Or CASCADE, depending on desired behavior

-- Optional: Add a function to update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Optional: Add triggers for updated_at column
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_sectors_updated_at') THEN
        CREATE TRIGGER set_sectors_updated_at
        BEFORE UPDATE ON public.sectors
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_chatbots_updated_at') THEN
        CREATE TRIGGER set_chatbots_updated_at
        BEFORE UPDATE ON public.chatbots
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_modal_configurations_updated_at') THEN
        CREATE TRIGGER set_modal_configurations_updated_at
        BEFORE UPDATE ON public.modal_configurations
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    END IF;
END
$$;
