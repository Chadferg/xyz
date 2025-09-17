const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

async function checkDatabase() {
  try {
    console.log('Checking Supabase connection...');
    
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      console.log('❌ Supabase environment variables not found');
      console.log('SUPABASE_URL:', supabaseUrl ? '✓ Found' : '❌ Missing');
      console.log('SUPABASE_SERVICE_ROLE_KEY:', supabaseKey ? '✓ Found' : '❌ Missing');
      return;
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // Test connection
    const { data, error } = await supabase
      .from('suppliers')
      .select('count', { count: 'exact' });
    
    if (error) {
      console.log('❌ Error connecting to database:', error.message);
      return;
    }
    
    console.log('✅ Successfully connected to Supabase database');
    console.log('\n📋 Checking suppliers table structure...');
    
    // Get the actual count
    const { count, error: countError } = await supabase
      .from('suppliers')
      .select('*', { count: 'exact', head: true });
    
    if (countError) {
      console.log('Error getting supplier count:', countError.message);
    } else {
      console.log('✅ Suppliers table accessible');
      console.log('Current supplier count:', count);
    }
    
    // Get a sample record
    const { data: suppliersData, error: suppliersError } = await supabase
      .from('suppliers')
      .select('*')
      .limit(1);
    
    if (suppliersError) {
      console.log('Error reading suppliers table:', suppliersError.message);
    } else {
      if (suppliersData.length > 0) {
        console.log('Sample supplier record:', JSON.stringify(suppliersData[0], null, 2));
      }
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

checkDatabase();
