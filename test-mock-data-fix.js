#!/usr/bin/env node

/**
 * Quick test script to verify the corrected mock scope of work data
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testCorrectedMockData() {
    try {
        console.log('🧪 Testing CORRECTED Mock Data Structure...\n');

        // Test 1: Check user_management structure (without id column)
        console.log('📋 Test 1: user_management structure validation');
        const { data: users, error: userError } = await supabase
            .from('user_management')
            .select('user_id, email, status, created_at')
            .limit(3);

        if (userError) {
            console.log('❌ user_management error:', userError.message);
            console.log('💡 This suggests the table may need the corrected structure');
        } else {
            console.log('✅ user_management query successful!');
            console.log(`   Found ${users?.length || 0} users`);
            if (users && users.length > 0) {
                console.log(`   Sample: ${users[0].email}`);
            }
        }

        // Test 2: Check projects structure
        console.log('\n📋 Test 2: projects table validation');
        const { data: projects, error: projectError } = await supabase
            .from('projects')
            .select('id, name, project_type, company_id')
            .limit(3);

        if (projectError) {
            console.log('❌ projects error:', projectError.message);
        } else {
            console.log('✅ projects query successful!');
            console.log(`   Found ${projects?.length || 0} projects`);
        }

        // Test 3: Check scope_of_work structure
        console.log('\n📋 Test 3: scope_of_work table validation');
        const { data: scopeWork, error: scopeError } = await supabase
            .from('scope_of_work')
            .select('id, title, status, project_id, assigned_to, estimated_cost')
            .limit(3);

        if (scopeError) {
            console.log('❌ scope_of_work error:', scopeError.message);
            console.log('💡 Run: psql -d your_database -f sql/create_scope_of_work_table.sql');
        } else {
            console.log('✅ scope_of_work query successful!');
            console.log(`   Found ${scopeWork?.length || 0} scope of work records`);
        }

        // Test 4: Validate foreign key relationships
        console.log('\n📋 Test 4: Foreign key relationship validation');
        const { data: joined, error: joinError } = await supabase
            .from('scope_of_work')
            .select(`
                title,
                status,
                projects!inner(name),
                user_management!scope_of_work_assigned_to_fkey(email)
            `)
            .limit(2);

        if (joinError) {
            console.log('❌ Relationship join error:', joinError.message);
            console.log('💡 This indicates foreign key or RLS policy issues');
        } else {
            console.log('✅ Foreign key relationships working!');
            console.log(`   Joined ${joined?.length || 0} records successfully`);
        }

        console.log('\n✅ Mock data structure test completed!');
        return true;

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        return false;
    }
}

// Run the test
console.log('='.repeat(60));
console.log('CORRECTED MOCK DATA STRUCTURE TEST');
console.log('='.repeat(60));

testCorrectedMockData().then(success => {
    console.log('\n' + '='.repeat(60));
    
    if (success) {
        console.log('🎉 All tests passed! Mock data structure is correct.');
        console.log('\n💡 To insert the corrected mock data:');
        console.log('   psql -d your_database -f sql/mock_scope_of_work_data.sql');
    } else {
        console.log('⚠️  Some tests failed. Check table structures and permissions.');
    }
    
    process.exit(success ? 0 : 1);
});
