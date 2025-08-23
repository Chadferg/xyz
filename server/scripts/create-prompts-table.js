/**
 * Script to create the prompts table in PostgreSQL
 * This can be used as an alternative to Supabase if needed
 */

import { Pool } from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Database connection configuration
const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT) || 5432,
  database: process.env.POSTGRES_DATABASE || 'postgres',
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
});

async function createPromptsTable() {
  const client = await pool.connect();
  
  try {
    console.log('Creating prompts table...');
    
    // Create prompts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS prompts (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name TEXT NOT NULL,
        content TEXT NOT NULL,
        description TEXT,
        organization_id UUID,
        sector_id UUID,
        type TEXT DEFAULT 'general',
        category TEXT DEFAULT 'default',
        tags TEXT[] DEFAULT '{}',
        is_active BOOLEAN DEFAULT true,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);
    
    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_organization_id ON prompts(organization_id)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_sector_id ON prompts(sector_id)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_type ON prompts(type)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_category ON prompts(category)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_tags ON prompts USING GIN(tags)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_is_active ON prompts(is_active)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_created_at ON prompts(created_at DESC)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_name ON prompts USING gin(name gin_trgm_ops)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_prompts_content ON prompts USING gin(content gin_trgm_ops)
    `);
    
    console.log('Prompts table created successfully!');
    
    // Add some sample data
    console.log('Adding sample prompts...');
    
    await client.query(`
      INSERT INTO prompts (name, content, description, type, category, tags) VALUES 
      ($1, $2, $3, $4, $5, $6),
      ($7, $8, $9, $10, $11, $12)
      ON CONFLICT DO NOTHING
    `, [
      'Code Review Prompt',
      'Please review the following code and provide feedback on best practices, security, and performance:',
      'Standard code review template',
      'coding',
      'development',
      ['code', 'review', 'best-practices'],
      'Legal Document Analysis',
      'Analyze the following legal document for compliance issues and potential risks:',
      'Legal document analysis template',
      'analysis',
      'legal',
      ['legal', 'compliance', 'analysis']
    ]);
    
    console.log('Sample prompts added successfully!');
    
  } catch (error) {
    console.error('Error creating prompts table:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

// Run the script if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  createPromptsTable();
}

export default createPromptsTable;
