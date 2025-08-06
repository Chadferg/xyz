-- Complete agents migration: establish agents_tracking as single source of truth
-- This script handles both schema changes and data population

-- Step 1: Add agent_name column to agent_modal_assignments
ALTER TABLE public.agent_modal_assignments 
ADD COLUMN IF NOT EXISTS agent_name VARCHAR(255);

-- Step 2: Drop foreign key constraint if it exists
ALTER TABLE public.agent_modal_assignments 
DROP CONSTRAINT IF EXISTS agent_modal_assignments_agent_name_id_fkey;

-- Step 3: Drop agent_name_id column
ALTER TABLE public.agent_modal_assignments 
DROP COLUMN IF EXISTS agent_name_id;

-- Step 4: Make agent_name NOT NULL
ALTER TABLE public.agent_modal_assignments 
ALTER COLUMN agent_name SET NOT NULL;

-- Step 5: Create index on agent_name for performance
CREATE INDEX IF NOT EXISTS idx_agent_modal_assignments_agent_name 
ON public.agent_modal_assignments(agent_name);

-- Step 6: Rename agent_names table to deprecated
ALTER TABLE public.agent_names 
RENAME TO agent_names_deprecated;

-- Step 7: Clear existing agent_modal_assignments
TRUNCATE TABLE public.agent_modal_assignments;

-- Step 8: Populate agent_modal_assignments with actual agent mappings
-- This creates proper mappings based on agents_tracking and actual modal configurations

-- 00435 - Contracts Post Award agents
INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Legal Analysis Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '00435'
WHERE mc.modal_key LIKE '%00435%' AND (mc.display_name LIKE '%Legal%' OR mc.modal_key LIKE '%legal%')
LIMIT 1;

INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Financial Analysis Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '00435'
WHERE mc.modal_key LIKE '%00435%' AND (mc.display_name LIKE '%Financial%' OR mc.modal_key LIKE '%finance%')
LIMIT 1;

INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Contract Analysis Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '00435'
WHERE mc.modal_key LIKE '%00435%' AND (mc.display_name LIKE '%Contract%' OR mc.modal_key LIKE '%contract%')
LIMIT 1;

INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Correspondence Reply Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '00435'
WHERE mc.modal_key = '00435-03-CorrespondenceReplyModal'
LIMIT 1;

INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Minutes Compile Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '00435'
WHERE mc.modal_key = '00435-03-MinutesCompileModal'
LIMIT 1;

-- 00889 - Director Finance agents
INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Finance Minutes Compile Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '00889'
WHERE mc.modal_key LIKE '%00889%' AND mc.display_name LIKE '%Minutes%'
LIMIT 1;

INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Method Statement Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '00889'
WHERE mc.modal_key LIKE '%00889%' AND mc.display_name LIKE '%Method%'
LIMIT 1;

INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Finance Risk Assessment Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '00889'
WHERE mc.modal_key LIKE '%00889%' AND mc.display_name LIKE '%Risk%'
LIMIT 1;

-- 03010 - Email Management agents
INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Email Categorization Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '03010'
WHERE mc.modal_key LIKE '%03010%' AND (mc.display_name LIKE '%Categoriz%' OR mc.modal_key LIKE '%categorize%')
LIMIT 1;

INSERT INTO public.agent_modal_assignments (agent_name, modal_configuration_id, page_id, created_at, updated_at)
SELECT 
    'Email AI Search Agent' as agent_name,
    mc.id as modal_configuration_id,
    p.page_id,
    NOW() as created_at,
    NOW() as updated_at
FROM public.modal_configurations mc
JOIN public.pages p ON p.page_prefix = '03010'
WHERE mc.modal_key = '03010-EmailAISearchModal'
LIMIT 1;

-- Step 9: Create unified agent view
CREATE OR REPLACE VIEW public.agents_unified AS
SELECT 
    at.id,
    at.agent_name,
    at.company,
    at.sector,
    at.organization,
    at.phase,
    at.page_name,
    at.page_prefix,
    at.is_active,
    at.notes,
    at.created_at,
    at.updated_at,
    at.last_used,
    COALESCE(am.modal_count, 0) as modal_assignments
FROM public.agents_tracking at
LEFT JOIN (
    SELECT agent_name, COUNT(*) as modal_count
    FROM public.agent_modal_assignments
    GROUP BY agent_name
) am ON at.agent_name = am.agent_name
ORDER BY at.page_prefix, at.agent_name;

-- Step 10: Verify the migration
SELECT 
    'agents_tracking' as table_name,
    COUNT(*) as record_count
FROM public.agents_tracking
UNION ALL
SELECT 
    'agent_modal_assignments' as table_name,
    COUNT(*) as record_count
FROM public.agent_modal_assignments
UNION ALL
SELECT 
    'agent_names_deprecated' as table_name,
    COUNT(*) as record_count
FROM public.agent_names_deprecated;

-- Step 11: Show final agent assignments
SELECT 
    at.page_name,
    at.agent_name,
    COALESCE(am.modal_count, 0) as modal_assignments
FROM public.agents_tracking at
LEFT JOIN (
    SELECT agent_name, COUNT(*) as modal_count
    FROM public.agent_modal_assignments
    GROUP BY agent_name
) am ON at.agent_name = am.agent_name
ORDER BY at.page_prefix, at.agent_name;

-- Migration complete
SELECT '✅ Complete migration finished - agents_tracking is now the single source of truth with populated agent_modal_assignments' as status;
