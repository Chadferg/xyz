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

async function aggressivePagesCleanup() {
  console.log('=== AGGRESSIVE PAGES TABLE CLEANUP ===\n');
  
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
    
    // 3. Identify records to keep (from backup)
    console.log('\n3. IDENTIFYING RECORDS TO KEEP:');
    const recordsToKeep = backupRecords.map(r => r.page_id);
    console.log(`   Will keep ${recordsToKeep.length} records from backup`);
    
    // 4. Identify records to delete (not in backup)
    console.log('\n4. IDENTIFYING RECORDS TO DELETE:');
    const recordsToDelete = currentRecords.filter(record => 
      !recordsToKeep.includes(record.page_id)
    );
    
    console.log(`   Found ${recordsToDelete.length} records to DELETE`);
    
    // 5. Delete orphaned records
    if (recordsToDelete.length > 0) {
      console.log('\n5. DELETING ORPHANED RECORDS:');
      const orphanedIds = recordsToDelete.map(r => r.page_id);
      
      // Delete in batches of 50
      for (let i = 0; i < orphanedIds.length; i += 50) {
        const batch = orphanedIds.slice(i, i + 50);
        
        const { error: deleteError } = await supabase
          .from('pages')
          .delete()
          .in('page_id', batch);
        
        if (deleteError) {
          console.error(`❌ Error deleting batch ${Math.floor(i/50) + 1}:`, deleteError);
        } else {
          console.log(`   ✅ Deleted batch ${Math.floor(i/50) + 1}: ${batch.length} records`);
        }
      }
    }
    
    // 6. Update/insert backup records
    console.log('\n6. RESTORING BACKUP RECORDS:');
    
    // Update existing records to match backup data
    for (let i = 0; i < backupRecords.length; i += 50) {
      const batch = backupRecords.slice(i, i + 50);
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
    
    // 7. Final verification
    console.log('\n7. FINAL VERIFICATION:');
    const { data: finalRecords, error: finalError } = await supabase
      .from('pages')
      .select('*');
    
    if (finalError) {
      console.error('❌ Error in final verification:', finalError);
    } else {
      console.log(`   Final total records: ${finalRecords.length}`);
      
      const activeRecords = finalRecords.filter(r => r.is_active);
      console.log(`   Active records: ${activeRecords.length}`);
      
      // Check for bloated sections
      const prefixCounts = {};
      finalRecords.forEach(record => {
        const prefix = record.page_prefix || 'NO_PREFIX';
        prefixCounts[prefix] = (prefixCounts[prefix] || 0) + 1;
      });
      
      const bloatedSections = Object.entries(prefixCounts)
        .filter(([prefix, count]) => count > 10)
        .sort((a, b) => b[1] - a[1]);
      
      if (bloatedSections.length > 0) {
        console.log('   ⚠️  Bloated sections still present:');
        bloatedSections.slice(0, 5).forEach(([prefix, count]) => {
          console.log(`   - ${prefix}: ${count} records`);
        });
      } else {
        console.log('   ✅ No bloated sections found');
      }
      
      // Verify key sections
      const salesRecords = finalRecords.filter(r => r.page_prefix === '00875');
      const devRecords = finalRecords.filter(r => r.page_prefix === '00872');
      
      console.log(`   Sales section records: ${salesRecords.length}`);
      console.log(`   Developer section records: ${devRecords.length}`);
    }
    
    console.log('\n=== AGGRESSIVE CLEANUP COMPLETE ===');
    console.log('\nSummary:');
    console.log(`✅ Deleted ${recordsToDelete.length} orphaned records`);
    console.log(`✅ Restored ${backupRecords.length} backup records`);
    console.log(`✅ Final record count: ${finalRecords.length}`);
    
    if (finalRecords.length <= 200) {
      console.log('\n🎉 SUCCESS: Pages table is now at correct size!');
    } else {
      console.log('\n⚠️  WARNING: Pages table may still be too large');
    }
    
  } catch (e) {
    console.error('❌ Error during cleanup:', e);
  }
}

aggressivePagesCleanup();
