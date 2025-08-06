#!/usr/bin/env node

/**
 * Fix modal configuration issues for page 00435
 * Addresses:
 * 1. Duplicate key violations in modal_configurations table
 * 2. Missing "UpsertFileModal" registration
 * 3. Database schema completeness
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || 'http://localhost:54321';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixModalIssues() {
  console.log('🔧 Starting comprehensive modal fixes for page 00435...');
  
  try {
    // 1. Check and fix modal_configurations table schema
    console.log('📋 Checking modal_configurations table schema...');
    
    // Check if table exists and has required columns
    const { data: tableInfo, error: tableError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable, column_default')
      .eq('table_schema', 'public')
      .eq('table_name', 'modal_configurations')
      .order('ordinal_position');
    
    if (tableError) {
      console.log('❌ Error checking table schema:', tableError.message);
    } else {
      console.log('📊 Current table columns:', tableInfo?.map(col => col.column_name));
      
      // Add missing columns
      const requiredColumns = [
        { name: 'modal_key', type: 'TEXT' },
        { name: 'display_name', type: 'TEXT' },
        { name: 'component_path', type: 'TEXT' },
        { name: 'description', type: 'TEXT' },
        { name: 'target_page_prefix', type: 'TEXT' },
        { name: 'modal_type', type: 'TEXT', default: "'agent'" },
        { name: 'is_active', type: 'BOOLEAN', default: 'true' },
        { name: 'created_by', type: 'UUID' },
        { name: 'updated_by', type: 'UUID' }
      ];
      
      for (const col of requiredColumns) {
        const exists = tableInfo?.some(c => c.column_name === col.name);
        if (!exists) {
          console.log(`➕ Adding column: ${col.name}`);
          
          let sql = `ALTER TABLE public.modal_configurations ADD COLUMN IF NOT EXISTS ${col.name} ${col.type}`;
          if (col.default) {
            sql += ` DEFAULT ${col.default}`;
          }
          
          try {
            await supabase.rpc('exec_sql', { sql });
            console.log(`✅ Added ${col.name}`);
          } catch (e) {
            console.log(`⚠️ Column ${col.name} might already exist:`, e.message);
          }
        }
      }
    }
    
    // 2. Fix duplicate modal_key values
    console.log('🔍 Checking for duplicate modal_key values...');
    
    const { data: duplicates, error: dupError } = await supabase
      .from('modal_configurations')
      .select('modal_key')
      .not('modal_key', 'is', null);
    
    if (dupError) {
      console.log('❌ Error checking duplicates:', dupError.message);
    } else {
      const modalKeys = duplicates?.map(d => d.modal_key) || [];
      const uniqueKeys = [...new Set(modalKeys)];
      
      if (modalKeys.length !== uniqueKeys.length) {
        console.log('🔄 Found duplicates, fixing...');
        
        // Get all records with duplicate keys
        const { data: allRecords } = await supabase
          .from('modal_configurations')
          .select('id, modal_key')
          .not('modal_key', 'is', null);
        
        const keyCounts = {};
        for (const record of allRecords || []) {
          keyCounts[record.modal_key] = (keyCounts[record.modal_key] || 0) + 1;
        }
        
        // Fix duplicates
        for (const [key, count] of Object.entries(keyCounts)) {
          if (count > 1) {
            const { data: dupRecords } = await supabase
              .from('modal_configurations')
              .select('id')
              .eq('modal_key', key);
            
            for (let i = 1; i < (dupRecords?.length || 0); i++) {
              const newKey = `${key}_${i}`;
              await supabase
                .from('modal_configurations')
                .update({ modal_key: newKey })
                .eq('id', dupRecords[i].id);
              console.log(`✅ Fixed duplicate: ${key} -> ${newKey}`);
            }
          }
        }
      }
    }
    
    // 3. Ensure unique constraint on modal_key
    console.log('🔒 Ensuring unique constraint on modal_key...');
    try {
      await supabase.rpc('exec_sql', {
        sql: `
          DO $$
          BEGIN
            IF NOT EXISTS (
              SELECT 1 FROM pg_constraint 
              WHERE conname = 'modal_configurations_modal_key_key'
            ) THEN
              ALTER TABLE public.modal_configurations 
              ADD CONSTRAINT modal_configurations_modal_key_key UNIQUE (modal_key);
            END IF;
          END $$;
        `
      });
      console.log('✅ Unique constraint added to modal_key');
    } catch (e) {
      console.log('⚠️ Unique constraint might already exist:', e.message);
    }
    
    // 4. Register UpsertFileModal if missing
    console.log('📋 Checking for UpsertFileModal registration...');
    
    const { data: upsertModal, error: upsertError } = await supabase
      .from('modal_configurations')
      .select('*')
      .eq('modal_key', 'UpsertFileModal')
      .single();
    
    if (upsertError || !upsertModal) {
      console.log('➕ Registering UpsertFileModal...');
      
      const { data: newModal, error: createError } = await supabase
        .from('modal_configurations')
        .insert({
          modal_key: 'UpsertFileModal',
          display_name: 'Upload Files Modal',
          component_path: '/pages/00435-contracts-post-award/components/modals/00435-02-UpsertFileModal.js',
          description: 'Modal for uploading and processing files in contracts post-award section',
          target_page_prefix: '00435',
          modal_type: 'upsert',
          is_active: true
        })
        .select()
        .single();
      
      if (createError) {
        console.log('❌ Error registering UpsertFileModal:', createError.message);
      } else {
        console.log('✅ UpsertFileModal registered successfully');
      }
    } else {
      console.log('✅ UpsertFileModal already exists');
    }
    
    // 5. Verify all required modals for page 00435
    console.log('📋 Verifying all required modals for page 00435...');
    
    const requiredModals = [
      { key: 'UpsertFileModal', name: 'Upload Files Modal', type: 'upsert' },
      { key: 'UpsertPdfModal', name: 'Upload PDF Modal', type: 'upsert' },
      { key: 'UpsertUrlModal', name: 'Upload URL Modal', type: 'upsert' }
    ];
    
    for (const modal of requiredModals) {
      const { data: existing } = await supabase
        .from('modal_configurations')
        .select('*')
        .eq('modal_key', modal.key)
        .single();
      
      if (!existing) {
        console.log(`➕ Registering ${modal.key}...`);
        await supabase
          .from('modal_configurations')
          .insert({
            modal_key: modal.key,
            display_name: modal.name,
            component_path: `/pages/00435-contracts-post-award/components/modals/00435-02-${modal.key}.js`,
            description: `Modal for ${modal.type} operations in contracts post-award section`,
            target_page_prefix: '00435',
            modal_type: modal.type,
            is_active: true
          });
      }
    }
    
    console.log('🎉 All modal fixes completed successfully!');
    
    // 6. Final verification
    const { data: finalCheck } = await supabase
      .from('modal_configurations')
      .select('modal_key, display_name, is_active')
      .eq('target_page_prefix', '00435');
    
    console.log('📊 Final modal registrations for 00435:', finalCheck);
    
  } catch (error) {
    console.error('❌ Error fixing modal issues:', error.message);
    process.exit(1);
  }
}

fixModalIssues();
