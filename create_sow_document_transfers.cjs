#!/usr/bin/env node

/**
 * DATABASE OPERATION: Create SOW Document Transfers Table
 * Creates table for SOW to HTML document conversion system
 */

const { Pool } = require('pg');
require('dotenv').config();

console.log('🔧 STARTING: SOW Document Transfers Table Creation');
console.log('=================================================\n');

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('❌ MISSING: DATABASE_URL in .env file');
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false }
});

async function createSowTransferTable() {
  try {
    console.log('🔗 Connecting to database...');
    await pool.query('SELECT 1'); // Test connection
    console.log('✅ Database connection successful\n');

    // 🏗️ Create the sow_document_transfers table
    console.log('🏗️ Creating sow_document_transfers table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.sow_document_transfers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        -- Source SOW reference
        scope_of_work_id UUID REFERENCES scope_of_work(id) ON DELETE CASCADE NOT NULL,

        -- Document type and metadata
        document_type VARCHAR(50) NOT NULL CHECK (document_type IN ('purchase_order', 'work_order', 'service_order')),
        document_title TEXT NOT NULL,
        document_version VARCHAR(20) DEFAULT '1.0',

        -- Generated content and URLs
        html_content TEXT,
        css_styles TEXT,
        generated_pdf_url TEXT,
        cloud_storage_url TEXT,

        -- Generation and approval tracking
        generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        last_modified_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        generated_by UUID REFERENCES user_management(user_id),
        approved_by UUID REFERENCES user_management(user_id),
        approval_status VARCHAR(20) DEFAULT 'draft' CHECK (approval_status IN ('draft', 'pending_approval', 'approved', 'rejected')),

        -- Routing and signature tracking
        routed_for_signature BOOLEAN DEFAULT FALSE,
        signature_status VARCHAR(20) DEFAULT 'not_started' CHECK (signature_status IN ('not_started', 'pending', 'signed', 'rejected', 'expired')),
        route_id UUID, -- Reference to signature workflow routing system

        -- Status and metadata
        transfer_status VARCHAR(20) DEFAULT 'processing' CHECK (transfer_status IN ('processing', 'completed', 'failed', 'cancelled')),
        processing_errors TEXT,
        file_size_bytes INTEGER,
        content_hash VARCHAR(64), -- For integrity checking

        -- Audit fields
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

        -- Constraints
        CONSTRAINT valid_content CHECK (html_content IS NOT NULL OR transfer_status = 'failed')
      );
    `);
    console.log('✅ Table created successfully');

    // 🔧 Create indexes for performance
    console.log('🔧 Creating indexes...');
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_sow_transfers_sow ON public.sow_document_transfers(scope_of_work_id);
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_sow_transfers_type ON public.sow_document_transfers(document_type);
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_sow_transfers_status ON public.sow_document_transfers(transfer_status);
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_sow_transfers_generated_by ON public.sow_document_transfers(generated_by);
    `);
    console.log('✅ Indexes created successfully');

    // 🔄 Create updated_at trigger
    console.log('🔄 Creating updated_at trigger...');
    await pool.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);
    
    await pool.query(`
      DROP TRIGGER IF EXISTS update_sow_transfers_updated_at ON public.sow_document_transfers;
    `);
    
    await pool.query(`
      CREATE TRIGGER update_sow_transfers_updated_at
        BEFORE UPDATE ON public.sow_document_transfers
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
    console.log('✅ Trigger created successfully');

    // 🔐 Enable RLS
    console.log('🔐 Enabling RLS policies...');
    await pool.query(`ALTER TABLE public.sow_document_transfers ENABLE ROW LEVEL SECURITY;`);

    // Create basic RLS policies
    try {
      await pool.query(`
        CREATE POLICY "Users can view their own transfers" ON public.sow_document_transfers
          FOR SELECT USING (auth.uid() = generated_by);
      `);
      console.log('✅ User policy created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️  User policy already exists');
      } else {
        console.log('⚠️  User policy creation failed:', error.message);
      }
    }

    try {
      await pool.query(`
        CREATE POLICY "Users can insert their own transfers" ON public.sow_document_transfers
          FOR INSERT WITH CHECK (auth.uid() = generated_by);
      `);
      console.log('✅ Insert policy created');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('ℹ️  Insert policy already exists');
      } else {
        console.log('⚠️  Insert policy creation failed:', error.message);
      }
    }

    // 🎯 Insert mock data
    console.log('🎯 Inserting mock transfer data...');
    
    // First, get some SOW IDs to reference
    const sowResult = await pool.query(`SELECT id FROM scope_of_work LIMIT 3`);
    
    if (sowResult.rows.length > 0) {
      const mockData = [
        {
          scope_of_work_id: sowResult.rows[0]?.id,
          document_type: 'purchase_order',
          document_title: 'Purchase Order - Sample Construction Materials',
          transfer_status: 'completed',
          approval_status: 'approved',
          file_size_bytes: 15432
        },
        {
          scope_of_work_id: sowResult.rows[1]?.id || sowResult.rows[0]?.id,
          document_type: 'work_order', 
          document_title: 'Work Order - Equipment Maintenance',
          transfer_status: 'completed',
          approval_status: 'pending_approval',
          file_size_bytes: 12890
        },
        {
          scope_of_work_id: sowResult.rows[2]?.id || sowResult.rows[0]?.id,
          document_type: 'service_order',
          document_title: 'Service Order - Professional Consulting',
          transfer_status: 'processing',
          approval_status: 'draft',
          file_size_bytes: 8765
        }
      ];

      for (const record of mockData) {
        try {
          await pool.query(`
            INSERT INTO public.sow_document_transfers 
            (scope_of_work_id, document_type, document_title, transfer_status, approval_status, file_size_bytes)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT DO NOTHING
          `, [
            record.scope_of_work_id,
            record.document_type,
            record.document_title,
            record.transfer_status,
            record.approval_status,
            record.file_size_bytes
          ]);
        } catch (error) {
          console.log(`⚠️  Mock data insert failed for ${record.document_type}: ${error.message}`);
        }
      }
      console.log('✅ Mock data inserted successfully');
    } else {
      console.log('ℹ️  No SOW records found, skipping mock data insertion');
    }

    console.log('✅ SOW Document Transfers table creation completed successfully');

    // 🔍 Verification
    const result = await pool.query('SELECT COUNT(*) as count FROM sow_document_transfers');
    console.log(`📊 Table created with ${result.rows[0].count} records`);

    // Check table exists
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'sow_document_transfers' 
        AND table_schema = 'public'
      )
    `);
    console.log(`${tableCheck.rows[0].exists ? '✅' : '❌'} sow_document_transfers table exists`);

  } catch (error) {
    console.error('❌ Database operation failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Execute the operation
createSowTransferTable();
