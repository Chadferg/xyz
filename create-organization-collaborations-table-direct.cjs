const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Get Supabase credentials from environment
const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

console.log('🔍 Environment variables loaded:');
console.log('SUPABASE_URL:', supabaseUrl);
console.log('SUPABASE_SERVICE_ROLE_KEY exists:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createOrganizationCollaborationsTable() {
  console.log('🔍 Creating organization_collaborations table...');
  
  try {
    // First check if table already exists
    const { data: existingTable, error: checkError } = await supabase
      .from('organization_collaborations')
      .select('id')
      .limit(1);
    
    if (existingTable && existingTable.length > 0) {
      console.log('✅ organization_collaborations table already exists');
      return true;
    }
    
    // If we get here, the table doesn't exist, so create it
    console.log('📝 Creating organization_collaborations table...');
    
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS public.organization_collaborations (
        id uuid not null default gen_random_uuid (),
        primary_organization_id uuid not null,
        collaborating_organization_id uuid not null,
        shared_sections text[] null default '{}'::text[],
        agent_sharing_permissions text[] null default '{}'::text[],
        is_active boolean null default true,
        created_at timestamp with time zone null default now(),
        updated_at timestamp with time zone null default now(),
        constraint organization_collaborations_pkey primary key (id),
        constraint organization_collaborations_primary_organization_id_collabo_key unique (
          primary_organization_id,
          collaborating_organization_id
        ),
        constraint organization_collaborations_collaborating_organization_id_fkey foreign KEY (collaborating_organization_id) references organizations (id) on delete CASCADE,
        constraint organization_collaborations_primary_organization_id_fkey foreign KEY (primary_organization_id) references organizations (id) on delete CASCADE,
        constraint chk_different_organizations check (
          (primary_organization_id <> collaborating_organization_id)
        )
      ) TABLESPACE pg_default;

      create index IF not exists idx_org_collab_primary on public.organization_collaborations using btree (primary_organization_id) TABLESPACE pg_default;
      create index IF not exists idx_org_collab_collaborating on public.organization_collaborations using btree (collaborating_organization_id) TABLESPACE pg_default;
      create index IF not exists idx_org_collab_active on public.organization_collaborations using btree (is_active) TABLESPACE pg_default;

      create trigger update_organization_collaborations_updated_at BEFORE
      update on organization_collaborations for EACH row
      execute FUNCTION update_updated_at_column ();
    `;
    
    // Try to execute the SQL directly
    const { error } = await supabase.rpc('execute_sql', { sql: createTableSQL });
    
    if (error) {
      console.error('❌ Error creating table:', error.message);
      return false;
    }
    
    console.log('✅ organization_collaborations table created successfully');
    return true;
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    return false;
  }
}

// Run the function
createOrganizationCollaborationsTable().then((success) => {
  if (success) {
    console.log('=== TABLE CREATION COMPLETE ===');
  } else {
    console.log('=== TABLE CREATION FAILED ===');
  }
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('❌ Script failed:', error.message);
  process.exit(1);
});
