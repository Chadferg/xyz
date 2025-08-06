const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Debug environment variables
console.log('🔍 Environment variables:');
console.log('SUPABASE_URL:', process.env.SUPABASE_URL);
console.log('SUPABASE_SERVICE_ROLE_KEY exists:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);
console.log('SUPABASE_ANON_KEY exists:', !!process.env.SUPABASE_ANON_KEY);

// Get Supabase credentials from environment
const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

console.log('Using SUPABASE_URL:', supabaseUrl);
console.log('Using SUPABASE_KEY:', supabaseKey ? '***' : 'undefined');

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration');
  console.log('SUPABASE_URL:', supabaseUrl);
  console.log('SUPABASE_SERVICE_ROLE_KEY:', supabaseKey ? '***' : 'undefined');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createOrganizationCollaborationsTable() {
  console.log('🔍 Creating organization_collaborations table...');
  
  try {
    // Check if table already exists
    const { data: existingTable, error: tableError } = await supabase
      .from('organization_collaborations')
      .select('id')
      .limit(1);
    
    if (tableError && !tableError.message.includes('relation "organization_collaborations" does not exist')) {
      console.error('❌ Error checking table existence:', tableError.message);
      return;
    }
    
    if (existingTable && existingTable.length > 0) {
      console.log('✅ organization_collaborations table already exists');
      return;
    }
    
    // Create the table using Supabase SQL
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS organization_collaborations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        primary_organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        collaborating_organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        shared_sections TEXT[] DEFAULT '{}',
        agent_sharing_permissions TEXT[] DEFAULT '{}',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        CONSTRAINT chk_different_organizations CHECK (primary_organization_id != collaborating_organization_id),
        UNIQUE(primary_organization_id, collaborating_organization_id)
      );
      
      CREATE INDEX IF NOT EXISTS idx_org_collab_primary ON organization_collaborations(primary_organization_id);
      CREATE INDEX IF NOT EXISTS idx_org_collab_collaborating ON organization_collaborations(collaborating_organization_id);
      CREATE INDEX IF NOT EXISTS idx_org_collab_active ON organization_collaborations(is_active);
      
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
      END;
      $$ language 'plpgsql';
      
      CREATE TRIGGER update_organization_collaborations_updated_at 
          BEFORE UPDATE ON organization_collaborations 
          FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
      
      COMMENT ON TABLE organization_collaborations IS 'Defines collaborations between organizations for cross-organizational accordion sharing';
      COMMENT ON COLUMN organization_collaborations.primary_organization_id IS 'The organization that owns the primary accordion structure';
      COMMENT ON COLUMN organization_collaborations.collaborating_organization_id IS 'The organization that collaborates with the primary organization';
      COMMENT ON COLUMN organization_collaborations.shared_sections IS 'Array of section IDs that are shared between organizations';
      COMMENT ON COLUMN organization_collaborations.agent_sharing_permissions IS 'Array of agent IDs that can be shared between organizations';
    `;
    
    // Execute the query
    const { error } = await supabase.rpc('execute_sql', { sql: createTableQuery });
    
    if (error) {
      console.error('❌ Error creating table:', error.message);
      return;
    }
    
    console.log('✅ organization_collaborations table created successfully');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
  }
}

// Run the function
createOrganizationCollaborationsTable().then(() => {
  console.log('=== TABLE CREATION COMPLETE ===');
  process.exit(0);
}).catch(error => {
  console.error('❌ Script failed:', error.message);
  process.exit(1);
});
