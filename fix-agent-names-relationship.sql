-- Fix agent names relationship to establish single source of truth
-- This migration adds proper foreign key relationship between agents_tracking and agent_names

-- Step 1: Add agent_name_id column to agents_tracking
ALTER TABLE public.agents_tracking 
ADD COLUMN IF NOT EXISTS agent_name_id INTEGER;

-- Step 2: Create foreign key constraint
ALTER TABLE public.agents_tracking 
ADD CONSTRAINT fk_agents_tracking_agent_name 
FOREIGN KEY (agent_name_id) 
REFERENCES public.agent_names(id);

-- Step 3: Map existing agents to their corresponding agent_name categories
-- Map individual agents to their category types

-- Legal Analysis Agent -> Legal Analysis Agents (id: 12)
UPDATE public.agents_tracking 
SET agent_name_id = 12 
WHERE agent_name = 'Legal Analysis Agent';

-- Financial Analysis Agent -> Financial Analysis Agents (id: 13)
UPDATE public.agents_tracking 
SET agent_name_id = 13 
WHERE agent_name = 'Financial Analysis Agent';

-- Contract Analysis Agent -> Contract Management Agents (id: 14)
UPDATE public.agents_tracking 
SET agent_name_id = 14 
WHERE agent_name = 'Contract Analysis Agent';

-- Contract Notifications Agent -> Contract Management Agents (id: 14)
UPDATE public.agents_tracking 
SET agent_name_id = 14 
WHERE agent_name = 'Contract Notifications Agent';

-- Correspondence Reply Agent -> Contract Management Agents (id: 14)
UPDATE public.agents_tracking 
SET agent_name_id = 14 
WHERE agent_name = 'Correspondence Reply Agent';

-- Minutes Compile Agent -> Contract Management Agents (id: 14)
UPDATE public.agents_tracking 
SET agent_name_id = 14 
WHERE agent_name = 'Minutes Compile Agent';

-- Finance Minutes Compile Agent -> Financial Analysis Agents (id: 13)
UPDATE public.agents_tracking 
SET agent_name_id = 13 
WHERE agent_name = 'Finance Minutes Compile Agent';

-- Method Statement Agent -> Financial Analysis Agents (id: 13)
UPDATE public.agents_tracking 
SET agent_name_id = 13 
WHERE agent_name = 'Method Statement Agent';

-- Finance Risk Assessment Agent -> Risk Assessment Agents (id: 17)
UPDATE public.agents_tracking 
SET agent_name_id = 17 
WHERE agent_name = 'Finance Risk Assessment Agent';

-- Email Categorization Agent -> Email Management Agents (id: 15)
UPDATE public.agents_tracking 
SET agent_name_id = 15 
WHERE agent_name = 'Email Categorization Agent';

-- Step 4: Make agent_name_id NOT NULL after mapping
ALTER TABLE public.agents_tracking 
ALTER COLUMN agent_name_id SET NOT NULL;

-- Step 5: Create index for performance
CREATE INDEX IF NOT EXISTS idx_agents_tracking_agent_name_id 
ON public.agents_tracking(agent_name_id);

-- Step 6: Create view for joined data to maintain backward compatibility
CREATE OR REPLACE VIEW public.agents_with_categories AS
SELECT 
    at.id,
    at.agent_name,
    an.name as agent_category,
    an.description as category_description,
    at.company,
    at.sector,
    at.organization,
    at.phase,
    at.page_id,
    at.page_name,
    at.page_prefix,
    at.contributor_id,
    at.created_at,
    at.updated_at,
    at.is_active,
    at.notes,
    at.last_used
FROM public.agents_tracking at
JOIN public.agent_names an ON at.agent_name_id = an.id;

-- Step 7: Add comments
COMMENT ON COLUMN public.agents_tracking.agent_name_id IS 'Foreign key to agent_names table for agent category';
COMMENT ON VIEW public.agents_with_categories IS 'View joining agents_tracking with agent_names for complete agent information';

-- Step 8: Update RLS policies to include new column
-- (Existing policies will still work as they don't reference specific columns)
