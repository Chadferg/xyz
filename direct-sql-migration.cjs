const { Client } = require('pg');
require('dotenv').config();

async function runDirectSQL() {
  const client = new Client({
    host: 'aws-0-eu-central-1.pooler.supabase.com',
    port: 6543,
    database: 'postgres',
    user: 'postgres.mseizswoiwyewsidknta',
    password: process.env.PG_PASSWORD,
    ssl: true
  });

  try {
    console.log('🔌 Connecting to PostgreSQL database...');
    await client.connect();
    console.log('✅ Connected successfully');

    // Check current table structure
    console.log('\n🔍 Checking current table structure...');
    const tableInfo = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'document_stores' 
      ORDER BY ordinal_position;
    `);
    
    console.log('📊 Current columns:');
    tableInfo.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} ${row.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'}`);
    });

    // Add missing columns
    console.log('\n🔧 Adding missing columns...');
    
    const alterStatements = [
      'ALTER TABLE document_stores ADD COLUMN IF NOT EXISTS flowise_id VARCHAR(255);',
      'ALTER TABLE document_stores ADD COLUMN IF NOT EXISTS discipline_code VARCHAR(10);',
      'ALTER TABLE document_stores ADD COLUMN IF NOT EXISTS security_level VARCHAR(20) DEFAULT \'medium\';',
      'ALTER TABLE document_stores ADD COLUMN IF NOT EXISTS access_roles JSONB DEFAULT \'[]\';',
      'ALTER TABLE document_stores ADD COLUMN IF NOT EXISTS store_type VARCHAR(50) DEFAULT \'flowise\';'
    ];

    for (const statement of alterStatements) {
      try {
        console.log(`Executing: ${statement}`);
        await client.query(statement);
        console.log('✅ Success');
      } catch (error) {
        console.log(`❌ Error: ${error.message}`);
      }
    }

    // Create indexes
    console.log('\n🔧 Creating indexes...');
    const indexStatements = [
      'CREATE INDEX IF NOT EXISTS idx_document_stores_flowise_id ON document_stores(flowise_id);',
      'CREATE INDEX IF NOT EXISTS idx_document_stores_discipline_code ON document_stores(discipline_code);',
      'CREATE INDEX IF NOT EXISTS idx_document_stores_security_level ON document_stores(security_level);'
    ];

    for (const statement of indexStatements) {
      try {
        console.log(`Executing: ${statement}`);
        await client.query(statement);
        console.log('✅ Success');
      } catch (error) {
        console.log(`❌ Error: ${error.message}`);
      }
    }

    // Update known stores
    console.log('\n🔧 Updating known stores...');
    const updateStatements = [
      {
        sql: `UPDATE document_stores 
              SET flowise_id = $1, discipline_code = $2, security_level = $3, store_type = $4
              WHERE name = $5`,
        params: ['977a0660-2843-4ea0-bcd0-37e3194ceb1f', '00435', 'high', 'flowise', '00435-Contracts post-award']
      },
      {
        sql: `UPDATE document_stores 
              SET flowise_id = $1, discipline_code = $2, security_level = $3, store_type = $4, is_active = $5
              WHERE name = $6`,
        params: ['a4172f65-250f-4f4f-8740-3169a51942af', '00435', 'high', 'flowise', false, '00435-Contracts Post Award']
      }
    ];

    for (const update of updateStatements) {
      try {
        const result = await client.query(update.sql, update.params);
        console.log(`✅ Updated ${result.rowCount} row(s)`);
      } catch (error) {
        console.log(`❌ Error: ${error.message}`);
      }
    }

    // Extract discipline codes for all stores
    console.log('\n🔧 Extracting discipline codes from store names...');
    try {
      const extractResult = await client.query(`
        UPDATE document_stores 
        SET discipline_code = SUBSTRING(name FROM '^(\\d{5})-')
        WHERE discipline_code IS NULL AND name ~ '^\\d{5}-'
      `);
      console.log(`✅ Updated ${extractResult.rowCount} stores with discipline codes`);
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }

    // Set security levels based on discipline codes
    console.log('\n🔧 Setting security levels...');
    try {
      const securityResult = await client.query(`
        UPDATE document_stores 
        SET security_level = CASE 
          WHEN discipline_code IN ('00880', '01200', '02400') THEN 'critical'
          WHEN discipline_code IN ('00425', '00435', '01900', '02075') THEN 'high'
          ELSE 'medium'
        END
        WHERE security_level IS NULL OR security_level = 'medium'
      `);
      console.log(`✅ Updated ${securityResult.rowCount} stores with security levels`);
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }

    // Verify results
    console.log('\n🔍 Verifying results...');
    const verifyResult = await client.query(`
      SELECT name, flowise_id, discipline_code, security_level, is_active
      FROM document_stores 
      WHERE name LIKE '%00435%'
      ORDER BY name
    `);

    console.log('📊 Updated stores:');
    verifyResult.rows.forEach(row => {
      console.log(`  - ${row.name}`);
      console.log(`    Flowise ID: ${row.flowise_id || 'NULL'}`);
      console.log(`    Discipline: ${row.discipline_code || 'NULL'}`);
      console.log(`    Security: ${row.security_level || 'NULL'}`);
      console.log(`    Active: ${row.is_active}`);
    });

  } catch (error) {
    console.log('❌ Database error:', error.message);
  } finally {
    await client.end();
    console.log('\n🔌 Database connection closed');
  }
}

runDirectSQL();
