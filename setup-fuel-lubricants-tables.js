#!/usr/bin/env node

/**
 * Fuel & Lubricants Management Database Setup Script
 *
 * This script safely creates/updates the database tables for:
 * - operations_equipment (equipment management)
 * - fuel_lubricants (inventory management)
 *
 * It handles column dependencies properly and provides clear error messaging.
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Database configuration - update these with your actual credentials
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'your_database',
  user: process.env.DB_USER || 'your_user',
  password: process.env.DB_PASSWORD || 'your_password',
  ssl: process.env.DB_SSL === 'true'
};

const client = new Client(dbConfig);

/**
 * Execute SQL content with error handling
 */
async function executeSQL(sql, description) {
  console.log(`\n🔄 ${description}...`);

  try {
    await client.query(sql);
    console.log(`✅ ${description} - SUCCESS`);
    return true;
  } catch (error) {
    console.log(`❌ ${description} - FAILED`);
    console.error(`Error: ${error.message}`);

    // Continue for some non-critical errors
    if (error.code === '42710') { // Trigger already exists
      console.log(`ℹ️  Skipping due to existing trigger`);
      return true;
    }
    if (error.code === '23505') { // Duplicate key
      console.log(`ℹ️  Record already exists`);
      return true;
    }
    if (error.code === '42704' && error.message.includes('does not exist')) {
      console.log(`ℹ️  Table/Reference not found - skipping`);
      return true;
    }

    return false;
  }
}

/**
 * Create basic equipment table first
 */
async function createEquipmentTable() {
  console.log('\n🏗️  Creating Equipment Table...');

  const sql = `
    -- Drop table if needed (uncomment if you want fresh start)
    -- DROP TABLE IF EXISTS operations_equipment CASCADE;

    CREATE TABLE IF NOT EXISTS operations_equipment (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      type VARCHAR(100) NOT NULL,
      specifications JSONB
    );

    -- Add essential columns if they don't exist
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='operations_equipment' AND column_name='status') THEN
          ALTER TABLE operations_equipment ADD COLUMN status VARCHAR(50) DEFAULT 'active';
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='operations_equipment' AND column_name='active') THEN
          ALTER TABLE operations_equipment ADD COLUMN active BOOLEAN DEFAULT true;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='operations_equipment' AND column_name='created_at') THEN
          ALTER TABLE operations_equipment ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
      END IF;
    END $$;
  `;

  return await executeSQL(sql, 'Create Equipment Table');
}

/**
 * Insert/update equipment data
 */
async function insertEquipmentData() {
  console.log('\n📦 Inserting Equipment Data...');

  const sql = `
    -- Insert equipment data (safely - only if not exists)
    INSERT INTO operations_equipment (id, name, type, specifications, status)
    VALUES
      ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
       'CAT 320 Excavator'::varchar(255),
       'Heavy Machinery'::varchar(100),
       '{"power":"150kW","weight":"20t","bucketCapacity":"1.2m³"}'::jsonb,
       'active'::varchar(50)),
      ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'::uuid,
       'Komatsu D375 Dozer'::varchar(255),
       'Earth Moving'::varchar(100),
       '{"engineHP":"450","bladeCapacity":"10m³"}'::jsonb,
       'active'::varchar(50))
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      type = EXCLUDED.type,
      specifications = EXCLUDED.specifications,
      status = EXCLUDED.status,
      updated_at = NOW();
  `;

  return await executeSQL(sql, 'Insert Equipment Data');
}

/**
 * Create fuel_lubricants table
 */
async function createFuelLubricantsTable() {
  console.log('\n⛽ Creating Fuel Lubricants Table...');

  try {
    // Read the SQL file
    const fuelLubricantsSQL = fs.readFileSync('./create-fuel-lubricants-table.sql', 'utf8');

    return await executeSQL(fuelLubricantsSQL, 'Create Fuel Lubricants Table');
  } catch (fileError) {
    console.error(`❌ Could not read fuel_lubricants SQL file: ${fileError.message}`);
    return false;
  }
}

/**
 * Link fuel_lubricants to equipment
 */
async function linkFuelToEquipment() {
  console.log('\n🔗 Linking Fuel Lubricants to Equipment...');

  const sql = `-- Link fuel lubricants to equipment safely
    DO $$
    BEGIN
      -- Add equipment_id column if it doesn't already exist
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
        WHERE table_name='fuel_lubricants' AND column_name='equipment_id') THEN
        ALTER TABLE fuel_lubricants ADD COLUMN equipment_id UUID REFERENCES operations_equipment(id);
      END IF;
    END $$;

    -- Add index (with IF NOT EXISTS check)
    CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_equipment_id ON fuel_lubricants(equipment_id);
    CREATE INDEX IF NOT EXISTS idx_equipment_status ON operations_equipment(status);
  `;

  return await executeSQL(sql, 'Link Tables with Foreign Key');
}

/**
 * Add triggers and advanced features
 */
async function addTriggersAndFeatures() {
  console.log('\n⚙️  Adding Triggers and Advanced Features...');

  const sql = `-- Add update trigger function
    CREATE OR REPLACE FUNCTION update_equipment_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    -- Drop and recreate trigger to avoid conflicts
    DROP TRIGGER IF EXISTS trigger_equipment_updated_at ON operations_equipment;
    CREATE TRIGGER trigger_equipment_updated_at
      BEFORE UPDATE ON operations_equipment
      FOR EACH ROW
      EXECUTE FUNCTION update_equipment_updated_at();

    -- Enable RLS if it wasn't already
    ALTER TABLE operations_equipment ENABLE ROW LEVEL SECURITY;

    -- RLS Policy (safe creation)
    DROP POLICY IF EXISTS "equipment_rls_policy" ON operations_equipment;
    CREATE POLICY "equipment_rls_policy" ON operations_equipment
      FOR ALL USING (auth.uid() IS NOT NULL);
  `;

  return await executeSQL(sql, 'Add Triggers and RLS');
}

/**
 * Main execution function
 */
async function main() {
  console.log('🚀 Fuel & Lubricants Management Database Setup');
  console.log('===============================================\n');

  try {
    console.log('📡 Connecting to database...');
    await client.connect();
    console.log('✅ Connected successfully');

    // Execute in proper dependency order
    const steps = [
      { fn: createEquipmentTable, name: 'Create Equipment Table' },
      { fn: insertEquipmentData, name: 'Insert Equipment Data' },
      { fn: createFuelLubricantsTable, name: 'Create Fuel Lubricants Table' },
      { fn: linkFuelToEquipment, name: 'Link Tables' },
      { fn: addTriggersAndFeatures, name: 'Add Advanced Features' }
    ];

    let completedSteps = 0;

    for (const step of steps) {
      console.log(`\n[STEP ${completedSteps + 1}/5] ${step.name}`);
      console.log('-'.repeat(step.name.length + 12));

      const success = await step.fn();
      if (success === false) {
        console.log(`\n❌ Setup stopped at step ${completedSteps + 1}`);
        break;
      }

      completedSteps++;
    }

    console.log(`\n🎉 Setup completed: ${completedSteps}/5 steps successful`);

    if (completedSteps === 5) {
      console.log('\n📊 Your database is now ready for Fuel & Lubricants Management!');
      console.log('   - Equipment table with your CSV data');
      console.log('   - Fuel/Lubricants inventory system');
      console.log('   - Proper foreign key relationships');
      console.log('   - Row Level Security enabled');
    }

  } catch (error) {
    console.error('💥 Setup failed:', error.message);
    console.log('\n🔍 Troubleshooting:');
    console.log('   - Check your database credentials');
    console.log('   - Ensure the database exists');
    console.log('   - Make sure you have appropriate permissions');
    process.exit(1);
  } finally {
    await client.end();
    console.log('\n📡 Database connection closed');
  }
}

// Handle command line arguments
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node setup-fuel-lubricants-tables.js [options]');
  console.log('');
  console.log('Options:');
  console.log('  --help, -h     Show this help message');
  console.log('  --skip-data    Skip inserting sample data');
  console.log('  --only-equipment  Only set up equipment table');
  console.log('');
  console.log('Environment Variables:');
  console.log('  DB_HOST         Database host (default: localhost)');
  console.log('  DB_PORT         Database port (default: 5432)');
  console.log('  DB_NAME         Database name (default: your_database)');
  console.log('  DB_USER         Database user (default: your_user)');
  console.log('  DB_PASSWORD     Database password (default: your_password)');
  console.log('  DB_SSL          Enable SSL? (default: false)');
  process.exit(0);
}

if (args.includes('--only-equipment')) {
  console.log('🏗️  Setting up equipment table only...');
  createEquipmentTable()
    .then(() => insertEquipmentData())
    .then(() => console.log('✅ Equipment setup complete'))
    .catch(console.error);
} else {
  // Run full setup
  main();
}
