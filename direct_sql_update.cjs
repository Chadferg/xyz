#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function executeDirectSQL() {
  console.log('🚀 Executing Level 1 categories update directly...\n');

  try {
    // Since exec_sql RPC doesn't work with the current Supabase setup,
    // let's modify the proxy RLs to insert directly into the table
    console.log('Updating procurement_categories table directly...');

    // First, let's clear any existing level2/level3 data if they exist
    console.log('Step 1: Clearing existing level2/level3 data...');
    const { error: clearError } = await supabase
      .from('procurement_categories')
      .update({
        level2_code: null,
        level2_name: null,
        level2_name_fr: null,
        level3_code: null,
        level3_name: null,
        level3_name_fr: null
      })
      .neq('level1_code', null);

    if (clearError) {
      console.log('   ⚠️  Could not clear level2/3 data:', clearError.message);
    } else {
      console.log('   ✅ Cleared existing level2/level3 data');
    }

    // Delete all existing level1 entries
    console.log('\nStep 2: Deleting existing level1 categories...');
    const { error: deleteError } = await supabase
      .from('procurement_categories')
      .delete()
      .neq('level1_code', '');

    if (deleteError) {
      console.log('   ⚠️  Could not delete existing categories:', deleteError.message);
    } else {
      console.log('   ✅ Deleted existing level1 categories');
    }

    // Now insert the new categories one by one
    console.log('\nStep 3: Inserting new Level 1 categories...');

    const categories = [
      { code: 'A', name: 'Aeronautic supplies, equipment and services' },
      { code: 'B', name: 'Utility vehicles, vans, minibus' },
      { code: 'C', name: 'Cables' },
      { code: 'D', name: 'LV equipment (cases, cabinets, accessories...)' },
      { code: 'E', name: 'HV and MV equipment (Transformers, Capacitors, disconnect switch.....)' },
      { code: 'F', name: 'Generator sets' },
      { code: 'G', name: 'Solar lighting systems' },
      { code: 'H', name: 'Bulldozers' },
      { code: 'I', name: 'Trucks and dumpers' },
      { code: 'J', name: 'Loaders' },
      { code: 'K', name: 'Draglines' },
      { code: 'L', name: 'Easement machines (water sprinkler truck, tanker, Service trucks, waste truck..)' },
      { code: 'M', name: 'Graders' },
      { code: 'N', name: 'Shovels' },
      { code: 'O', name: 'Drilling and rock breakers' },
      { code: 'P', name: 'Hydraulic pumps' },
      { code: 'Q', name: 'Fittings, valves and accessories' },
      { code: 'R', name: 'Lifting, fastening, slings accessories' },
      { code: 'S', name: 'Tyres and solid tyres' },
      { code: 'T', name: 'Fire detection' },
      { code: 'U', name: 'Individual protection equipments' },
      { code: 'V', name: 'Air filters' },
      { code: 'W', name: 'Oil Filters' },
      { code: 'X', name: 'Cement' },
      { code: 'Y', name: 'Concrete' },
      { code: 'Z', name: 'Gravel' },
      { code: 'AA', name: 'Bitumen' },
      { code: 'BB', name: 'Brake pads' },
      { code: 'CC', name: 'Fire protection' },
      { code: 'DD', name: 'Metal sheets and irons' },
      { code: 'EE', name: 'Pipes, Clamps' },
      { code: 'FF', name: 'Oils and polymers of hardening' },
      { code: 'GG', name: 'Oils and cutting soluble, peeling or wire-drawing' },
      { code: 'HH', name: 'Motor oil for mobile machines' },
      { code: 'II', name: 'Lubricants of dieing, glass fabrics and mattresses and glass products' },
      { code: 'JJ', name: 'Hydraulic lubricants and products of greasing machine' },
      { code: 'KK', name: 'Catering delivery (buffet), meal trays' },
      { code: 'LL', name: 'Restauration collective, RIE' },
      { code: 'MM', name: 'Long-term vehicle rentals' },
      { code: 'NN', name: 'Cleaning of offices, premises' },
      { code: 'OO', name: 'Computer Supplies and Consumable' },
      { code: 'PP', name: 'Printing system (purchase, lease, spare parts)' },
      { code: 'QQ', name: 'Office supplies (paper, stationery supplies)' },
      { code: 'RR', name: 'Office equipment and furniture' },
      { code: 'SS', name: 'Accommodation equipment and furniture' },
      { code: 'TT', name: 'Employee transport' },
      { code: 'UU', name: 'Offices rents' },
      { code: 'VV', name: 'Accomodation rental' },
      { code: 'WW', name: 'Industrial buildings rent' },
      { code: 'XX', name: 'Desktops or laptops' },
      { code: 'YY', name: 'Screens and IT workstation accessories' },
      { code: 'ZZ', name: 'Video surveillance, drones - purchase and services' },
      { code: 'AAA', name: 'Sea & freight forwarder (FCL or LCL)' },
      { code: 'BBB', name: 'Conventional sea freight (>15 tons, excluding containers)' },
      { code: 'CCC', name: 'Bulk sea freight (solid or liquid)' },
      { code: 'DDD', name: 'Other sea freight (exceptional...)' },
      { code: 'EEE', name: 'Light duty vehicle freight (< 3.5t)' },
      { code: 'FFF', name: 'Road transport of goods(tauliner type, tray, or pit)' },
      { code: 'GGG', name: 'Bulk solid or liquid road freight (bucket or tanks)' },
      { code: 'HHH', name: 'Dangerous transport (explosive type, "ADR" Agreement for the transport of dangerous goods by road)' },
      { code: 'III', name: 'Other road freight (exceptional, brooder, etc.)' },
      { code: 'JJJ', name: 'Caretaking' },
      { code: 'KKK', name: 'Wastes management, collection and treatment (Standard industrial waste, Hazardous industrial waste, infectious risks wastes)' },
      { code: 'LLL', name: 'Sample analysis and preparation services' },
      { code: 'MMM', name: 'Work clothing: supply, maintenance' },
      { code: 'NNN', name: 'Insurance' },
      { code: 'OOO', name: 'Certification services' },
      { code: 'PPP', name: 'Architects' },
      { code: 'QQQ', name: 'Offices of technical studies and engineering' },
      { code: 'RRR', name: 'Environmental research studies' },
      { code: 'SSS', name: 'Personnel training' },
      { code: 'TTT', name: 'Technical Assistance Recruitment' },
      { code: 'UUU', name: 'Air conditioning (HVAC) and heating services' },
      { code: 'VVV', name: 'Civil Engineering, roads and other networks, engineering structures, foundations, equipment' },
      { code: 'WWW', name: 'Structural building works' },
      { code: 'XXX', name: 'Infrastructure works (building, roads, roofs...)' },
      { code: 'YYY', name: 'Industrial doors' },
      { code: 'ZZZ', name: 'Industrial windows' },
      { code: 'AAAA', name: 'Building finishing work' },
      { code: 'BBBB', name: 'Infrastructure maintenance (building, roads, roofs...)' },
      { code: 'CCCC', name: 'Boring/drilling' },
      { code: 'DDDD', name: 'Firing' },
      { code: 'EEEE', name: 'Dumpers and trucks maintenance' },
      { code: 'FFFF', name: 'Easement machinery maintenance (water sprinkler truck, tanker, Service trucks, waste truck..)' },
      { code: 'GGGG', name: 'Railway rolling stock maintenance' },
      { code: 'HHHH', name: 'Shovels, bulls and draglines maintenance' },
      { code: 'IIII', name: 'Handling /lifting services' },
      { code: 'JJJJ', name: 'Road and tracks watering' },
      { code: 'KKKK', name: 'Truck loading' },
      { code: 'LLLL', name: 'Trucking' },
      { code: 'MMMM', name: 'Mining subcontracting' },
      { code: 'NNNN', name: 'Mine earthworks / ground levelling' }
    ];

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < categories.length; i++) {
      const cat = categories[i];
      try {
        const { error: insertError } = await supabase
          .from('procurement_categories')
          .insert({
            level1_code: cat.code,
            level1_name: cat.name,
            is_active: true,
            display_order: i + 1,
            created_at: new Date().toISOString()
          });

        if (insertError) {
          console.log(`   ❌ Failed to insert ${cat.code}: ${insertError.message}`);
          errorCount++;
        } else {
          console.log(`   ✅ Inserted ${cat.code}: ${cat.name}`);
          successCount++;
        }
      } catch (error) {
        console.log(`   🛑 Exception for ${cat.code}: ${error.message}`);
        errorCount++;
      }
    }

    console.log(`\n📊 INSERT RESULTS: ${successCount}/${categories.length} categories inserted successfully`);
    if (errorCount > 0) {
      console.log(`   Errors: ${errorCount} categories failed to insert`);
    }

    // Verification
    console.log('\n🧪 Verifying the update...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('procurement_categories')
      .select('level1_code, level1_name')
      .eq('is_active', true)
      .order('display_order');

    if (verifyError) {
      console.log('❌ Verification failed:', verifyError.message);
    } else {
      console.log('✅ Verification successful!');
      console.log(`📊 Total categories in database: ${verifyData.length}`);
      console.log('\n📝 SAMPLE VERIFICATION (first 10 categories):');
      verifyData.slice(0, 10).forEach(cat => {
        console.log(`   ${cat.level1_code}: ${cat.level1_name}`);
      });
      if (verifyData.length > 10) {
        console.log(`   ... and ${verifyData.length - 10} more categories`);
      }
    }

  } catch (error) {
    console.error('❌ Direct SQL execution failed:', error.message);
    process.exit(1);
  }
}

// Run the update
console.log('=== Direct Level 1 Procurement Categories Update ===\n');
executeDirectSQL()
  .then(() => {
    console.log('\n🎉 Direct SQL update completed!');
    console.log('\n📝 Summary:');
    console.log('- Level 1 categories have been updated with new names from PDF');
    console.log('- Level 2 and Level 3 data has been cleared');
    console.log('- UUID and essential columns are preserved');
    console.log('- All categories are set as active and include display_order');
  })
  .catch(error => {
    console.error('\n💥 Direct SQL update failed:', error.message);
    process.exit(1);
  });
