const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();
const fs = require('fs');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Parse backup CSV to get valid record IDs
function getValidRecordIds() {
  const csvPath = '/Users/alistairtennant/Downloads/pages_rows (18).csv';
  
  if (!fs.existsSync(csvPath)) {
    console.error('❌ Backup CSV file not found');
    return null;
  }
  
  const csvContent = fs.readFileSync(csvPath, 'utf8');
  const lines = csvContent.split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/\"/g, ''));
  
  const validIds = new Set();
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim()) {
      const values = lines[i].split(',').map(v => v.trim().replace(/\"/g, ''));
      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || null;
      });
      
      if (record.page_id) {
        validIds.add(record.page_id);
      }
    }
  }
  
  console.log(`✅ Found ${validIds.size} valid record IDs from backup`);
  return Array.from(validIds);
}

async function safePagesCleanup() {
  console.log('=== SAFE PAGES TABLE CLEANUP ===\n');
  
  try {
    // Get valid record IDs from backup
    const validIds = getValidRecordIds();
    if (!validIds) {
      console.error('❌ Cannot proceed without valid IDs');
      return;
    }
    
    // Get all current records
    console.log('1. FETCHING CURRENT RECORDS:');
    const { data: currentRecords, error: fetchError } = await supabase
      .from('pages')
      .select('page_id, parent_page_id, is_active');
    
    if (fetchError) {
      console.error('❌ Error fetching records:', fetchError);
      return;
    }
    
    console.log(`   Found ${currentRecords.length} total records`);
    
    // Separate records by type
    const recordsWithParents = currentRecords.filter(r => r.parent_page_id);
    const recordsWithoutParents = currentRecords.filter(r => !r.parent_page_id);
    
    console.log(`   Records with parents: ${recordsWithParents.length}`);
    console.log(`   Records without parents: ${recordsWithoutParents.length}`);
    
    // Identify orphaned records (not in backup)
    console.log('\n2. IDENTIFYING ORPHANED RECORDS:');
    const currentIds = new Set(currentRecords.map(r => r.page_id));
    const orphanedIds = Array.from(currentIds).filter(id => !validIds.includes(id));
    
    console.log(`   Found ${orphanedIds.length} orphaned records to cleanup`);
    
    // Separate orphaned records by dependency order
    const orphanedWithParents = orphanedIds.filter(id => 
      recordsWithParents.some(r => r.page_id === id)
    );
    const orphanedWithoutParents = orphanedIds.filter(id => 
      recordsWithoutParents.some(r => r.page_id === id)
    );
    
    console.log(`   Orphaned child records: ${orphanedWithParents.length}`);
    console.log(`   Orphaned parent records: ${orphanedWithoutParents.length}`);
    
    // Cleanup strategy: Deactivate instead of delete to avoid foreign key issues
    let totalCleaned = 0;
    
    // First deactivate child records
    if (orphanedWithParents.length > 0) {
      console.log('\n3. DEACTIVATING ORPHANED CHILD RECORDS:');
      
      for (let i = 0; i < orphanedWithParents.length; i += 50) {
        const batch = orphanedWithParents.slice(i, i + 50);
        
        const { error: updateError } = await supabase
          .from('pages')
          .update({ is_active: false })
          .in('page_id', batch);
        
        if (updateError) {
          console.error(`❌ Error deactivating child batch ${Math.floor(i/50) + 1}:`, updateError);
        } else {
          console.log(`   ✅ Deactivated child batch ${Math.floor(i/50) + 1}: ${batch.length} records`);
          totalCleaned += batch.length;
        }
      }
    }
    
    // Then deactivate parent records
    if (orphanedWithoutParents.length > 0) {
      console.log('\n4. DEACTIVATING ORPHANED PARENT RECORDS:');
      
      for (let i = 0; i < orphanedWithoutParents.length; i += 50) {
        const batch = orphanedWithoutParents.slice(i, i + 50);
        
        const { error: updateError } = await supabase
          .from('pages')
          .update({ is_active: false })
          .in('page_id', batch);
        
        if (updateError) {
          console.error(`❌ Error deactivating parent batch ${Math.floor(i/50) + 1}:`, updateError);
        } else {
          console.log(`   ✅ Deactivated parent batch ${Math.floor(i/50) + 1}: ${batch.length} records`);
          totalCleaned += batch.length;
        }
      }
    }
    
    // Restore valid records from backup
    console.log('\n5. RESTORING VALID BACKUP RECORDS:');
    console.log('   (This ensures all backup records are active and properly configured)');
    
    // Read backup data to get full record details
    const csvContent = fs.readFileSync('/Users/alistairtennant/Downloads/pages_rows (18).csv', 'utf8');
    const lines = csvContent.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/\"/g, ''));
    
    const backupRecords = [];
    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = lines[i].split(',').map(v => v.trim().replace(/\"/g, ''));
        const record = {};
        headers.forEach((header, index) => {
          record[header] = values[index] || null;
        });
        
        if (record.page_id && record.page_prefix && record.page_name) {
          backupRecords.push(record);
        }
      }
    }
    
    console.log(`   Found ${backupRecords.length} valid backup records`);
    
    // Update backup records to ensure they're active and properly configured
    for (let i = 0; i < backupRecords.length; i += 50) {
      const batch = backupRecords.slice(i, i + 50);
      const updates = batch.map(record => ({
        page_id: record.page_id,
        is_active: true
      }));
      
      const { error: updateError } = await supabase
        .from('pages')
        .upsert(updates, { onConflict: 'page_id' });
      
      if (updateError) {
        console.error(`❌ Error updating backup batch ${Math.floor(i/50) + 1}:`, updateError);
      } else {
        console.log(`   ✅ Updated backup batch ${Math.floor(i/50) + 1}: ${batch.length} records`);
      }
    }
    
    // Final verification
    console.log('\n6. FINAL VERIFICATION:');
    const { count: finalCount } = await supabase
      .from('pages')
      .select('*', { count: 'exact' });
    
    const { count: activeCount } = await supabase
      .from('pages')
      .select('*', { count: 'exact' })
      .eq('is_active', true);
    
    const { count: inactiveCount } = await supabase
      .from('pages')
      .select('*', { count: 'exact' })
      .eq('is_active', false);
    
    console.log(`   Total records: ${finalCount}`);
    console.log(`   Active records: ${activeCount}`);
    console.log(`   Inactive records: ${inactiveCount}`);
    console.log(`   Records cleaned up: ${totalCleaned}`);
    
    // Check for bloated sections
    const { data: allPages } = await supabase
      .from('pages')
      .select('page_prefix');
    
    const prefixCounts = {};
    allPages.forEach(page => {
      const prefix = page.page_prefix || 'NO_PREFIX';
      prefixCounts[prefix] = (prefixCounts[prefix] || 0) + 1;
    });
    
    const bloatedSections = Object.entries(prefixCounts)
      .filter(([prefix, count]) => count > 10)
      .sort((a, b) => b[1] - a[1]);
    
    if (bloatedSections.length > 0) {
      console.log('\n   ⚠️  Bloated sections still present:');
      bloatedSections.slice(0, 5).forEach(([prefix, count]) => {
        console.log(`   - ${prefix}: ${count} records`);
      });
    } else {
      console.log('\n   ✅ No bloated sections found');
    }
    
    if (activeCount <= 200 && bloatedSections.length === 0) {
      console.log('\n🎉 SUCCESS: Pages table is now properly cleaned!');
    } else {
      console.log('\n⚠️  WARNING: Pages table may still need attention');
    }
    
    console.log('\n=== SAFE CLEANUP COMPLETE ===');
    
  } catch (e) {
    console.error('❌ Error during cleanup:', e);
  }
}

safePagesCleanup();
