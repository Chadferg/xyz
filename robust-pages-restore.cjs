const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();
const fs = require('fs');

const supabaseUrl = process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Parse the backup CSV file
function parseBackupCSV() {
  const csvPath = '/Users/alistairtennant/Downloads/pages_rows (18).csv';
  
  if (!fs.existsSync(csvPath)) {
    console.error('❌ Backup CSV file not found at:', csvPath);
    return null;
  }
  
  const csvContent = fs.readFileSync(csvPath, 'utf8');
  const lines = csvContent.split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  
  const records = [];
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim()) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || null;
      });
      
      // Only include records with required fields
      if (record.page_id && record.page_prefix && record.page_name) {
        records.push(record);
      }
    }
  }
  
  console.log(`✅ Parsed ${records.length} valid records from backup CSV`);
  return records;
}

async function robustPagesRestore() {
  console.log('=== ROBUST PAGES TABLE RESTORE ===\n');
  
  try {
    // 1. Parse backup data
    console.log('1. LOADING BACKUP DATA:');
    const backupRecords = parseBackupCSV();
    if (!backupRecords) {
      console.error('❌ Cannot proceed without backup data');
      return;
    }
    
    console.log(`   Loaded ${backupRecords.length} valid records from backup`);
    
    // 2. Get current database state
    console.log('\n2. ANALYZING CURRENT DATABASE STATE:');
    const { data: currentRecords, error: currentError } = await supabase
      .from('pages')
      .select('*');
    
    if (currentError) {
      console.error('❌ Error fetching current records:', currentError);
      return;
    }
    
    console.log(`   Current database has ${currentRecords.length} records`);
    
    // 3. Identify problematic records (missing required fields)
    console.log('\n3. IDENTIFYING PROBLEMATIC RECORDS:');
    const problematicRecords = currentRecords.filter(record => 
      !record.page_prefix || !record.page_name || !record.page_id
    );
    
    console.log(`   Found ${problematicRecords.length} problematic records`);
    
    // 4. Clean up problematic records
    if (problematicRecords.length > 0) {
      console.log('\n4. CLEANING UP PROBLEMATIC RECORDS:');
      const problematicIds = problematicRecords.map(r => r.page_id);
      
      const { error: deleteError } = await supabase
        .from('pages')
        .delete()
        .in('page_id', problematicIds);
      
      if (deleteError) {
        console.error('❌ Error deleting problematic records:', deleteError);
      } else {
        console.log(`   ✅ Deleted ${problematicIds.length} problematic records`);
      }
    }
    
    // 5. Get clean current records
    console.log('\n5. GETTING CLEAN CURRENT RECORDS:');
    const { data: cleanCurrentRecords, error: cleanError } = await supabase
      .from('pages')
      .select('*');
    
    if (cleanError) {
      console.error('❌ Error fetching clean records:', cleanError);
      return;
    }
    
    console.log(`   Clean records: ${cleanCurrentRecords.length}`);
    
    // 6. Create restore plan
    console.log('\n6. CREATING RESTORE PLAN:');
    
    // Records that exist in both backup and current database
    const recordsToUpdate = backupRecords.filter(backup => {
      return cleanCurrentRecords.some(current => current.page_id === backup.page_id);
    });
    
    // Records that exist in backup but not in current database
    const recordsToInsert = backupRecords.filter(backup => {
      return !cleanCurrentRecords.some(current => current.page_id === backup.page_id);
    });
    
    // Records that exist in current database but not in backup (to deactivate)
    const recordsToDeactivate = cleanCurrentRecords.filter(current => {
      return !backupRecords.some(backup => backup.page_id === current.page_id);
    });
    
    console.log(`   Records to update: ${recordsToUpdate.length}`);
    console.log(`   Records to insert: ${recordsToInsert.length}`);
    console.log(`   Records to deactivate: ${recordsToDeactivate.length}`);
    
    // 7. Execute restore plan
    console.log('\n7. EXECUTING RESTORE PLAN:');
    
    // Update existing records
    if (recordsToUpdate.length > 0) {
      console.log('   Updating existing records...');
      for (let i = 0; i < recordsToUpdate.length; i += 50) {
        const batch = recordsToUpdate.slice(i, i + 50);
        const updates = batch.map(record => ({
          page_id: record.page_id,
          page_prefix: record.page_prefix,
          page_name: record.page_name,
          page_slug: record.page_slug || null,
          sector_id: record.sector_id,
          organization_id: record.organization_id,
          display_order: record.display_order ? parseInt(record.display_order) : null,
          parent_page_id: record.parent_page_id || null,
          is_active: record.is_active === 'true'
        }));
        
        const { error: updateError } = await supabase
          .from('pages')
          .upsert(updates, { onConflict: 'page_id' });
        
        if (updateError) {
          console.error(`❌ Error updating batch ${Math.floor(i/50) + 1}:`, updateError);
        } else {
          console.log(`   ✅ Updated batch ${Math.floor(i/50) + 1}: ${batch.length} records`);
        }
      }
    }
    
    // Insert new records
    if (recordsToInsert.length > 0) {
      console.log('   Inserting new records...');
      for (let i = 0; i < recordsToInsert.length; i += 50) {
        const batch = recordsToInsert.slice(i, i + 50);
        const inserts = batch.map(record => ({
          page_id: record.page_id,
          page_prefix: record.page_prefix,
          page_name: record.page_name,
          page_slug: record.page_slug || null,
          sector_id: record.sector_id,
          organization_id: record.organization_id,
          display_order: record.display_order ? parseInt(record.display_order) : null,
          parent_page_id: record.parent_page_id || null,
          is_active: record.is_active === 'true'
        }));
        
        const { error: insertError } = await supabase
          .from('pages')
          .insert(inserts);
        
        if (insertError) {
          console.error(`❌ Error inserting batch ${Math.floor(i/50) + 1}:`, insertError);
        } else {
          console.log(`   ✅ Inserted batch ${Math.floor(i/50) + 1}: ${batch.length} records`);
        }
      }
    }
    
    // Deactivate orphaned records
    if (recordsToDeactivate.length > 0) {
      console.log('   Deactivating orphaned records...');
      const orphanedIds = recordsToDeactivate.map(r => r.page_id);
      
      const { error: deactivateError } = await supabase
        .from('pages')
        .update({ is_active: false })
        .in('page_id', orphanedIds);
      
      if (deactivateError) {
        console.error('❌ Error deactivating orphaned records:', deactivateError);
      } else {
        console.log(`   ✅ Deactivated ${orphanedIds.length} orphaned records`);
      }
    }
    
    // 8. Final verification
    console.log('\n8. FINAL VERIFICATION:');
    const { data: finalRecords, error: finalError } = await supabase
      .from('pages')
      .select('*')
      .eq('is_active', true);
    
    if (finalError) {
      console.error('❌ Error in final verification:', finalError);
    } else {
      console.log(`   Final active records: ${finalRecords.length}`);
      
      // Check specific sections
      const salesRecords = finalRecords.filter(r => r.page_prefix === '00875');
      console.log(`   Sales section records: ${salesRecords.length}`);
      
      const devRecords = finalRecords.filter(r => r.page_prefix === '00872');
      console.log(`   Developer section records: ${devRecords.length}`);
      
      // Verify Sales section structure
      if (salesRecords.length > 0) {
        console.log('\n   Sales section details:');
        salesRecords.forEach(record => {
          console.log(`   - ${record.page_name} (${record.page_id})`);
          console.log(`     Parent: ${record.parent_page_id}`);
          console.log(`     Active: ${record.is_active}`);
        });
      }
      
      // Verify Developer section structure
      if (devRecords.length > 0) {
        console.log('\n   Developer section details:');
        devRecords.forEach(record => {
          console.log(`   - ${record.page_name} (${record.page_id})`);
          console.log(`     Parent: ${record.parent_page_id}`);
          console.log(`     Active: ${record.is_active}`);
        });
      }
    }
    
    console.log('\n=== ROBUST RESTORE COMPLETE ===');
    console.log('\nSummary:');
    console.log(`✅ Updated ${recordsToUpdate.length} existing records`);
    console.log(`✅ Inserted ${recordsToInsert.length} new records`);
    console.log(`✅ Deactivated ${recordsToDeactivate.length} orphaned records`);
    
    console.log('\nNext steps:');
    console.log('1. Restart the development server');
    console.log('2. Verify accordion functionality in UI');
    console.log('3. Test navigation to all sections');
    
  } catch (e) {
    console.error('❌ Error during restore:', e);
  }
}

robustPagesRestore();
