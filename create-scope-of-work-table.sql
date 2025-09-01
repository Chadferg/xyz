-- Create scope_of_work table
create table public.scope_of_work (
  id uuid not null default gen_random_uuid (),
  title character varying(255) not null,
  description text null,
  project_id uuid null,
  status character varying(50) null default 'draft'::character varying,
  priority character varying(20) null default 'medium'::character varying,
  estimated_cost numeric(12, 2) null,
  target_completion_date date null,
  assigned_to uuid null,
  scope_type character varying(50) not null default 'purchase_order'::character varying,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint scope_of_work_pkey primary key (id),
  constraint scope_of_work_assigned_to_fkey foreign KEY (assigned_to) references user_management (user_id),
  constraint scope_of_work_project_id_fkey foreign KEY (project_id) references projects (id)
) TABLESPACE pg_default;

create index IF not exists idx_scope_of_work_project on public.scope_of_work using btree (project_id) TABLESPACE pg_default;

create index IF not exists idx_scope_of_work_assigned_to on public.scope_of_work using btree (assigned_to) TABLESPACE pg_default;

create index IF not exists idx_scope_of_work_status on public.scope_of_work using btree (status) TABLESPACE pg_default;

create index IF not exists idx_scope_of_work_type on public.scope_of_work using btree (scope_type) TABLESPACE pg_default;

create index IF not exists idx_scope_of_work_priority on public.scope_of_work using btree (priority) TABLESPACE pg_default;

create index IF not exists idx_scope_of_work_created_at on public.scope_of_work using btree (created_at) TABLESPACE pg_default;

create trigger update_scope_of_work_updated_at BEFORE
update on scope_of_work for EACH row
execute FUNCTION update_updated_at_column ();
