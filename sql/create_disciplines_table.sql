-- Create a simple disciplines table for template creation dropdown (basic version)
-- This avoids complex constraints that might not exist in the target database
create table if not exists public.disciplines (
  id serial not null,
  name text not null,
  code character varying(6) not null,
  category text default 'department',
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  constraint disciplines_pkey primary key (id)
) TABLESPACE pg_default;

-- Insert sample disciplines data (23 different engineering disciplines/departments)
INSERT INTO public.disciplines (name, code, category, is_active) VALUES
('Electrical Engineering', '00850', 'department', true),
('Mechanical Engineering', '00851', 'department', true),
('Civil Engineering', '00852', 'department', true),
('Process Engineering', '00853', 'department', true),
('Structural Engineering', '00854', 'department', true),
('Architecture', '00855', 'department', true),
('Quantity Surveying', '00856', 'department', true),
('Project Management', '00857', 'department', true),
('Construction Management', '00858', 'department', true),
('Quality Assurance', '00859', 'department', true),
('Health & Safety', '00860', 'department', true),
('Environmental', '00861', 'department', true),
('IT & Communications', '00862', 'department', true),
('Logistics', '00863', 'department', true),
('Procurement', '00864', 'department', true),
('Finance', '00865', 'department', true),
('Human Resources', '00866', 'department', true),
('Legal', '00867', 'department', true),
('Risk Management', '00868', 'department', true),
('Operations', '00869', 'department', true),
('Supply Chain', '00870', 'department', true),
('Scheduling', '00871', 'department', true),
('Document Control', '00872', 'department', true)
ON CONFLICT DO NOTHING;

-- Verify the data was inserted
SELECT COUNT(*) as total_disciplines FROM public.disciplines;
SELECT id, name, code, category FROM public.disciplines ORDER BY id LIMIT 5;
