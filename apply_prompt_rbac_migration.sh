#!/bin/bash

# Prompt RBAC Migration Script
# Applies role-based access control fields to existing prompts table

echo "🚀 Starting Prompt RBAC Migration..."
echo "====================================="
echo ""

# Check for node and npm
if ! command -v node &> /dev/null; then
    echo "❌ ERROR: Node.js is not installed or not in PATH"
    echo "Please install Node.js to run database migrations"
    exit 1
fi

# Check for .env file
if [ ! -f .env ]; then
    echo "❌ ERROR: .env file not found"
    echo "Please ensure your .env file exists with database configuration"
    exit 1
fi

# Load environment variables
export $(grep -v '^#' .env | xargs)

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ ERROR: DATABASE_URL not found in .env file"
    echo "Please ensure your .env file contains a valid DATABASE_URL"
    exit 1
fi

echo "✅ Environment check passed"
echo "📋 Applying RBAC migration to database..."
echo ""

# Create a temporary node script to run the migration
cat > run_migration.js << 'EOF'
const { Pool } = require('pg');
const fs = require('fs');
require('dotenv').config();

async function runMigration() {
  console.log('🔧 Running Prompt RBAC Migration...');
  console.log('');

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    // Read and execute the migration file
    const migrationSQL = fs.readFileSync('sql/01810_prompt_rbac_migration.sql', 'utf8');

    await pool.query(migrationSQL);

    console.log('🎉 Migration completed successfully! ✅');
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
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigration();
EOF

# Run the migration
node run_migration.js

# Clean up
rm run_migration.js

echo ""
echo "🎯 Migration script completed!"
echo "Check your database to confirm RBAC fields were added successfully."
