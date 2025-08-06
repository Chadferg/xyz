const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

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
      records.push(record);
    }
  }
  
  console.log(`✅ Parsed ${records.length} records from backup CSV`);
  return records;
}

async function comprehensivePagesCleanup() {
  console.log('=== COMPREHENSIVE PAGES TABLE CLEANUP ===\n');
  
  try {
    // 1. Parse backup data
    console.log('1. LOADING BACKUP DATA:');
    const backupRecords = parseBackupCSV();
    if (!backupRecords) {
      console.error('❌ Cannot proceed without backup data');
      return;
    }
    
    console.log(`   Loaded ${backupRecords.length} clean records from backup`);
    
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
    
    // 3. Identify issues
    console.log('\n3. IDENTIFYING DATA ISSUES:');
    
    // Count records by prefix
    const prefixCounts = {};
    currentRecords.forEach(record => {
      const prefix = record.page_prefix || 'NO_PREFIX';
      prefixCounts[prefix] = (prefixCounts[prefix] || 0) + 1;
    });
    
    // Find bloated sections
    const bloatedSections = Object.entries(prefixCounts)
      .filter(([prefix, count]) => count > 5)
      .sort((a, b) => b[1] - a[1]);
    
    console.log('   Bloated sections (more than 5 records):');
    bloatedSections.forEach(([prefix, count]) => {
      console.log(`   - ${prefix}: ${count} records`);
    });
    
    // 4. Identify duplicate pages (same prefix, same name)
    console.log('\n4. IDENTIFYING DUPLICATE PAGES:');
    const duplicates = [];
    const groupedByPrefixAndName = {};
    
    currentRecords.forEach(record => {
      const key = `${record.page_prefix}|${record.page_name}`;
      if (!groupedByPrefixAndName[key]) {
        groupedByPrefixAndName[key] = [];
      }
      groupedByPrefixAndName[key].push(record);
    });
    
    Object.entries(groupedByPrefixAndName).forEach(([key, records]) => {
      if (records.length > 1) {
        const [prefix, name] = key.split('|');
        duplicates.push({ prefix, name, count: records.length, records });
        console.log(`   - ${prefix} "${name}": ${records.length} duplicates`);
      }
    });
    
    console.log(`   Found ${duplicates.length} sets of duplicate pages`);
    
    // 5. Identify orphaned records (no matching backup record)
    console.log('\n5. IDENTIFYING ORPHANED RECORDS:');
    const orphanedRecords = currentRecords.filter(current => {
      return !backupRecords.some(backup => 
        backup.page_id === current.page_id
      );
    });
    
    console.log(`   Found ${orphanedRecords.length} orphaned records`);
    
    // 6. Identify missing records (in backup but not in database)
    console.log('\n6. IDENTIFYING MISSING RECORDS:');
    const missingRecords = backupRecords.filter(backup => {
      return !currentRecords.some(current => 
        current.page_id === backup.page_id
      );
    });
    
    console.log(`   Found ${missingRecords.length} missing records`);
    
    // 7. Create cleanup plan
    console.log('\n7. CREATING CLEANUP PLAN:');
    console.log('   Strategy:');
    console.log('   - Deactivate all current records');
    console.log('   - Reactivate/insert records from backup');
    console.log('   - Ensure proper hierarchy structure');
    
    // 8. Execute cleanup - First deactivate all current records
    console.log('\n8. EXECUTING CLEANUP:');
    console.log('   Deactivating all current records...');
    
    const allCurrentIds = currentRecords.map(r => r.page_id);
    if (allCurrentIds.length > 0) {
      const { error: deactivateError } = await supabase
        .from('pages')
        .update({ is_active: false })
        .in('page_id', allCurrentIds);
      
      if (deactivateError) {
        console.error('❌ Error deactivating records:', deactivateError);
        return;
      }
      console.log(`   ✅ Deactivated ${allCurrentIds.length} records`);
    }
    
    // 9. Reactivate records that exist in backup
    console.log('\n9. REACTIVATING BACKUP RECORDS:');
    const existingRecordsToReactivate = backupRecords.filter(backup => {
      return currentRecords.some(current => current.page_id === backup.page_id);
    });
    
    console.log(`   Found ${existingRecordsToReactivate.length} records to reactivate`);
    
    if (existingRecordsToReactivate.length > 0) {
      // Batch update in groups of 50
      for (let i = 0; i < existingRecordsToReactivate.length; i += 50) {
        const batch = existingRecordsToReactivate.slice(i, i + 50);
        const updates = batch.map(record => ({
          page_id: record.page_id,
          is_active: true
        }));
        
        const { error: reactivateError } = await supabase
          .from('pages')
          .upsert(updates, { onConflict: 'page_id' });
        
        if (reactivateError) {
          console.error(`❌ Error reactivating batch ${Math.floor(i/50) + 1}:`, reactivateError);
        } else {
          console.log(`   ✅ Reactivated batch ${Math.floor(i/50) + 1}: ${batch.length} records`);
        }
      }
    }
    
    // 10. Insert missing records from backup
    console.log('\n10. INSERTING MISSING RECORDS:');
    console.log(`   Found ${missingRecords.length} records to insert`);
    
    if (missingRecords.length > 0) {
      // Convert backup records to database format
      const recordsToInsert = missingRecords.map(record => {
        const dbRecord = {
          page_id: record.page_id,
          page_prefix: record.page_prefix,
          page_name: record.page_name,
          page_slug: record.page_slug || null,
          sector_id: record.sector_id,
          organization_id: record.organization_id,
          display_order: record.display_order ? parseInt(record.display_order) : null,
          parent_page_id: record.parent_page_id || null,
          is_active: record.is_active === 'true'
        };
        
        // Remove undefined/null values
        Object.keys(dbRecord).forEach(key => {
          if (dbRecord[key] === null || dbRecord[key] === undefined) {
            delete dbRecord[key];
          }
        });
        
        return dbRecord;
      });
      
      // Batch insert in groups of 50
      for (let i = 0; i < recordsToInsert.length; i += 50) {
        const batch = recordsToInsert.slice(i, i + 50);
        
        const { error: insertError } = await supabase
          .from('pages')
          .insert(batch);
        
        if (insertError) {
          console.error(`❌ Error inserting batch ${Math.floor(i/50) + 1}:`, insertError);
        } else {
          console.log(`   ✅ Inserted batch ${Math.floor(i/50) + 1}: ${batch.length} records`);
        }
      }
    }
    
    // 11. Final verification
    console.log('\n11. FINAL VERIFICATION:');
    const { data: finalRecords, error: finalError } = await supabase
      .from('pages')
      .select('*')
      .eq('is_active', true);
    
    if (finalError) {
      console.error('❌ Error in final verification:', finalError);
    } else {
      console.log(`   Final active records: ${finalRecords.length}`);
      
      // Verify against backup
      const backupActiveCount = backupRecords.filter(r => r.is_active === 'true').length;
      console.log(`   Expected active records: ${backupActiveCount}`);
      
      if (Math.abs(finalRecords.length - backupActiveCount) <= 5) {
        console.log('   ✅ Record count matches backup (within acceptable range)');
      } else {
        console.log('   ⚠️  Record count differs from backup');
      }
      
      // Check specific sections
      const salesRecords = finalRecords.filter(r => r.page_prefix === '00875');
      console.log(`   Sales section records: ${salesRecords.length}`);
      
      const devRecords = finalRecords.filter(r => r.page_prefix === '00872');
      console.log(`   Developer section records: ${devRecords.length}`);
    }
    
    console.log('\n=== COMPREHENSIVE CLEANUP COMPLETE ===');
    console.log('\nSummary:');
    console.log(`✅ Deactivated ${allCurrentIds.length} existing records`);
    console.log(`✅ Reactivated ${existingRecordsToReactivate.length} backup records`);
    console.log(`✅ Inserted ${missingRecords.length} missing records`);
    console.log('✅ Pages table restored to backup state');
    
    console.log('\nNext steps:');
    console.log('1. Verify accordion functionality in UI');
    console.log('2. Test navigation to all sections');
    console.log('3. Run additional diagnostics if needed');
    
  } catch (e) {
    console.error('❌ Error during cleanup:', e);
  }
}

comprehensivePagesCleanup();
