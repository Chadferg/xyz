-- Create scope_of_work table with ALL required columns
-- This SQL creates the complete scope_of_work table schema with all fields used in the application

CREATE TABLE IF NOT EXISTS public.scope_of_work (
  -- Primary key
  id UUID NOT NULL DEFAULT gen_random_uuid(),

  -- Core SOW information
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  scope_type VARCHAR(50) DEFAULT 'purchase_order',

  -- Project and assignment
  project_id UUID,
  assigned_to UUID,

  -- Status and priority
  status VARCHAR(50) DEFAULT 'draft',
  priority VARCHAR(20) DEFAULT 'medium',

  -- Financial and timing
  estimated_cost NUMERIC(12,2),
  target_completion_date DATE,

  -- AI generation context fields (the missing fields causing the error)
  additional_context TEXT,
  project_specifications TEXT,
  compliance_requirements TEXT,
  reference_urls TEXT,
  reference_documents TEXT,

  -- Content and metadata
  content TEXT,
  draft_saved BOOLEAN DEFAULT FALSE,

  -- Audit timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  -- Constraints
  CONSTRAINT scope_of_work_pkey PRIMARY KEY (id),
  CONSTRAINT scope_of_work_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES user_management (user_id) ON DELETE SET NULL,
  CONSTRAINT scope_of_work_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL
) TABLESPACE pg_default;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_scope_of_work_project ON public.scope_of_work USING btree (project_id) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_scope_of_work_assigned_to ON public.scope_of_work USING btree (assigned_to) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_scope_of_work_status ON public.scope_of_work USING btree (status) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_scope_of_work_type ON public.scope_of_work USING btree (scope_type) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_scope_of_work_priority ON public.scope_of_work USING btree (priority) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_scope_of_work_created_at ON public.scope_of_work USING btree (created_at) TABLESPACE pg_default;

-- Trigger to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create the trigger on the scope_of_work table
CREATE TRIGGER update_scope_of_work_updated_at
    BEFORE UPDATE ON public.scope_of_work
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
