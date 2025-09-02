#!/usr/bin/env node

const { Client } = require('pg');
const fs = require('fs');

// Load .env file
require('dotenv').config();

async function main() {
  console.log('🔗 Connecting to Supabase...');

  // Use the Supabase URL from .env to extract database connection details
  const supabaseUrl = process.env.SUPABASE_URL;
  let [host] = supabaseUrl.replace('https://', '').split('.');

  const dbConfig = {
    host: `${host}.supabase.co`,
    port: 5432,
    database: 'postgres',
    user: 'postgres',
    password: process.env.SUPABASE_SERVICE_KEY,
    ssl: true
  };

  const client = new Client(dbConfig);

  try {
    await client.connect();
    console.log('✅ Connected successfully!');

    // Step 1: Create operations_equipment table safely
    console.log('🏗️ Creating equipment table...');

    const createSql = `
      -- Safe table creation
      CREATE TABLE IF NOT EXISTS operations_equipment (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100) NOT NULL,
        specifications JSONB,

        -- Add missing columns safely
        status VARCHAR(50) DEFAULT 'active',
        active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Index for performance
      CREATE INDEX IF NOT EXISTS idx_equipment_status ON operations_equipment(status);
      CREATE INDEX IF NOT EXISTS idx_equipment_type ON operations_equipment(type);
    `;

    await client.query(createSql);
    console.log('✅ Equipment table created!');

    // Step 2: Insert equipment data safely
    console.log('📦 Inserting equipment data...');

    const dataSql = `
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

    await client.query(dataSql);
    console.log('✅ Equipment data inserted!');

    // Step 3: Add foreign key to fuel_lubricants table
    console.log('🔗 Linking fuel_lubricants table...');

    const linkSql = `
      -- Add equipment_id column to fuel_lubricants table
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns
          WHERE table_name='fuel_lubricants' AND column_name='equipment_id') THEN
          ALTER TABLE fuel_lubricants ADD COLUMN equipment_id UUID REFERENCES operations_equipment(id);
        END IF;
      END $$;

      -- Add performance index
      CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_equipment_id ON fuel_lubricants(equipment_id);
    `;

    await client.query(linkSql);
    console.log('✅ Foreign key relationship established!');

    console.log('\n🎉 SUCCESS! Database setup complete!');
    console.log('   ✅ operations_equipment table created');
    console.log('   ✅ Equipment data populated');
    console.log('   ✅ Foreign key relationship configured');
    console.log('   ✅ Indexes created for performance');

  } catch (error) {
    console.error('❌ Database setup failed:');
    console.error('   Code:', error.code);
    console.error('   Message:', error.message);

    // Provide specific guidance
    if (error.code === 'ECONNREFUSED') {
      console.log('\n🔍 Troubleshooting:');
      console.log('   - Check internet connection');
      console.log('   - Verify database is accessible');
      console.log('   - Check firewall settings');
    } else if (error.code === '28P01') {
      console.log('\n🔍 Troubleshooting:');
      console.log('   - Check authentication credentials');
      console.log('   - Verify service key is correct');
      console.log('   - Ensure IP is whitelisted in Supabase');
    } else if (error.code === '42704') {
      console.log('\n🔍 Troubleshooting:');
      console.log('   - fuel_lubricants table may not exist yet');
      console.log('   - Run create-fuel-lubricants-table.sql first');
    }
  } finally {
    await client.end();
    console.log('\n📡 Connection closed');
  }
}

main().catch(console.error);
