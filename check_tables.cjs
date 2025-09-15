const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Read DATABASE_URL from .env file
const envPath = path.join(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const databaseUrl = envContent.split('\n').find(line => line.startsWith('DATABASE_URL=')).split('=')[1];

const client = new Client({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false }
});

async function checkTables() {
  try {
    await client.connect();
    
    // Check if project_templates table exists and its structure
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'project_templates' 
      ORDER BY ordinal_position
    `);
    
    console.log('project_templates table structure:');
    console.log(result.rows);
    
    // Check if form_templates table exists
    const formTemplatesResult = await client.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'form_templates' 
      ORDER BY ordinal_position
    `);
    
    console.log('\nform_templates table structure:');
    console.log(formTemplatesResult.rows);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkTables();
