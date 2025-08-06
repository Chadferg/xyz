#!/usr/bin/env node

/**
 * Script to update modal registry paths in the database to use 5-digit prefixes
 * This script will update the modal_configurations table to use the new file paths
 */

const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Mapping of old 4-digit prefixes to new 5-digit prefixes
const prefixMapping = {
  '0100': '00100',
  '0102': '00102',
  '0150': '00150',
  '0155': '00155',
  '0165': '00165',
  '0170': '00170',
  '0175': '00175',
  '0200': '00200',
  '0300': '00300',
  '0425': '00425',
  '0435': '00435',
  '0825': '00825',
  '0835': '00835',
  '0850': '00850',
  '0860': '00860',
  '0870': '00870',
  '0872': '00872',
  '0875': '00875',
  '0877': '00877',
  '0880': '00880',
  '0882': '00882',
  '0883': '00883',
  '0884': '00884',
  '0885': '00885',
  '0886': '00886',
  '0888': '00888',
  '0890': '00890',
  '0895': '00895',
  '0900': '00900',
  '1000': '01000',
  '1100': '01100',
  '1200': '01200',
  '1300': '01300',
  '1400': '01400',
  '1500': '01500',
  '1600': '01600',
  '1700': '01700',
  '1750': '01750',
  '1800': '01800',
  '1850': '01850',
  '1900': '01900',
  '2025': '02025',
  '2035': '02035',
  '2050': '02050',
  '2075': '02075',
  '2100': '02100',
  '2200': '02200',
  '2250': '02250',
  '2400': '02400',
  '2500': '02500',
  '3000': '03000',
  '3010': '03010'
};

async function updateModalPaths() {
  console.log('🔍 Fetching modal configurations...');
  
  try {
    const { data: modals, error } = await supabase
      .from('modal_configurations')
      .select('*');
    
    if (error) {
      console.error('❌ Error fetching modals:', error);
      return;
    }
    
    console.log(`📄 Found ${modals.length} modal configurations`);
    
    let updatedCount = 0;
    
    for (const modal of modals) {
      if (!modal.component_path) continue;
      
      let newPath = modal.component_path;
      let updated = false;
      
      // Update path to use 5-digit prefixes
      for (const [oldPrefix, newPrefix] of Object.entries(prefixMapping)) {
        // Update directory paths (e.g., @pages/0435-contracts-post-award/ -> @pages/00435-contracts-post-award/)
        const oldDirPattern = new RegExp(`@pages/${oldPrefix}-`, 'g');
        if (oldDirPattern.test(newPath)) {
          newPath = newPath.replace(oldDirPattern, `@pages/${newPrefix}-`);
          updated = true;
        }
        
        // Update file names (e.g., /0435-ContractSetupModal.js -> /00435-ContractSetupModal.js)
        const oldFilePattern = new RegExp(`/${oldPrefix}-`, 'g');
        if (oldFilePattern.test(newPath)) {
          newPath = newPath.replace(oldFilePattern, `/${newPrefix}-`);
          updated = true;
        }
      }
      
      if (updated) {
        console.log(`📝 Updating modal ${modal.modal_key}:`);
        console.log(`  Old: ${modal.component_path}`);
        console.log(`  New: ${newPath}`);
        
        const { error: updateError } = await supabase
          .from('modal_configurations')
          .update({ component_path: newPath })
          .eq('id', modal.id);
        
        if (updateError) {
          console.error(`❌ Error updating modal ${modal.modal_key}:`, updateError);
        } else {
          updatedCount++;
          console.log(`  ✅ Updated successfully`);
        }
      }
    }
    
    console.log(`\n✅ Modal path update complete!`);
    console.log(`📊 Summary:`);
    console.log(`  - Total modals: ${modals.length}`);
    console.log(`  - Updated modals: ${updatedCount}`);
    
  } catch (error) {
    console.error('❌ Error updating modal paths:', error);
  }
}

// Main execution
updateModalPaths();
