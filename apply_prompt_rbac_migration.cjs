#!/usr/bin/env node

/**
 * RBAC Migration Runner
 * Applies role-based access control fields to existing prompts table
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('🚀 Starting Prompt RBAC Migration...');
console.log('=====================================\n');

console.log('🔄 ALTERNATIVE: Manual Migration Steps:');
console.log('');
console.log('If database connection fails, run manually:');
console.log('  psql $DATABASE_URL -f sql/01810_prompt_rbac_migration.sql');
console.log('  (replace $DATABASE_URL with your actual connection string)');
console.log('');
console.log('📋 Manual steps:');
console.log('  1. Open your database in Supabase dashboard');
console.log('  2. Go to SQL Editor');
console.log('  3. Copy and paste contents of sql/01810_prompt_rbac_migration.sql');
console.log('  4. Execute the script');
console.log('');
console.log('⏳ Attempting automatic connection...\n');

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('❌ MISSING: DATABASE_URL in .env file');
  console.log('');
  console.log('💡 Please create DATABASE_URL in your .env file');
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: {
    rejectUnauthorized: false,
    ...((databaseUrl.includes('supabase')) && {
      ca: null,
      checkServerIdentity: () => undefined
    })
  }
});

async function runMigration() {
  try {
    console.log('🔗 Connecting to database...');
    await pool.query('SELECT 1'); // Test connection
    console.log('✅ Database connection successful\n');

    // Read and execute the migration SQL file
    const migrationPath = path.join(__dirname, 'sql/01810_prompt_rbac_migration.sql');
    console.log(`📖 Reading migration file: ${migrationPath}`);

    if (!fs.existsSync(migrationPath)) {
      throw new Error(`Migration file not found: ${migrationPath}`);
    }

    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    console.log('📧 Executing migration...');

    // Execute the migration
    await pool.query(migrationSQL);

    console.log('\n🎉 Migration completed successfully! ✅');
    console.log('');
    console.log('📊 Summary:');
    console.log('  🔒 RBAC fields added to prompts table');
    console.log('  ⚡ Indexes created for performance');
    console.log('  🔄 Existing prompts categorized');
    console.log('  🎯 Access permissions configured');
    console.log('');
    console.log('🚀 Next Steps:');
    console.log('  1. Restart your backend server');
    console.log('  2. Test role-based access filtering');
    console.log('  3. Deploy frontend with RBAC UI');
    console.log('');
    console.log('💡 Test Commands:');
    console.log('  • Check prompts: curl http://localhost:3060/api/prompts');
    console.log('  • Filter by role: curl "http://localhost:3060/api/prompts?role_type=system"');
    console.log('');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\n📋 Troubleshooting:');
    console.error('  • Check your DATABASE_URL in .env');
    console.error('  • Ensure PostgreSQL is running');
    console.error('  • Verify you have database admin privileges');
    console.error('  • Check sql/01810_prompt_rbac_migration.sql exists');
    process.exit(1);
  } finally {
    await pool.end();
    console.log('🔌 Database connection closed');
  }
}

// Execute the migration
runMigration();
