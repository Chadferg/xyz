#!/usr/bin/env node

/**
 * Execute SOW Document Transfers Table Creation
 * Uses Supabase client (works with Render environment)
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Colors for output
const colors = {
    RED: '\x1b[0;31m',
    GREEN: '\x1b[0;32m',
    YELLOW: '\x1b[1;33m',
    BLUE: '\x1b[0;34m',
    NC: '\x1b[0m' // No Color
};

console.log(`${colors.BLUE}==========================================`);
console.log('SOW DOCUMENT TRANSFERS TABLE CREATION');
console.log('Using Supabase Client (for Render)');
console.log(`==========================================${colors.NC}`);

// Function to print status
function printStatus(status, message) {
    const statusColors = {
        'INFO': colors.BLUE,
        'SUCCESS': colors.GREEN,
        'WARNING': colors.YELLOW,
        'ERROR': colors.RED
    };

    console.log(`${statusColors[status]}[${status}]${colors.NC} ${message}`);
}

// Check for required Supabase environment variables (Render setup)
printStatus('INFO', 'Checking Render Supabase environment variables...');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl) {
    printStatus('ERROR', 'SUPABASE_URL environment variable not found');
    printStatus('INFO', 'Make sure you have set up the Render environment variables: SUPABASE_URL and SUPABASE_SERVICE_KEY');
    process.exit(1);
}

if (!supabaseServiceKey) {
    printStatus('ERROR', 'SUPABASE_SERVICE_KEY environment variable not found');
    printStatus('INFO', 'Make sure you have set up the Render environment variables: SUPABASE_URL and SUPABASE_SERVICE_KEY');
    process.exit(1);
}

// Initialize Supabase client
const supabase = createClient(supabaseUrl, supabaseServiceKey);
const projectRef = supabaseUrl.replace('https://', '').replace('.supabase.co', '');
printStatus('INFO', `Detected Supabase project: ${projectRef}`);
printStatus('SUCCESS', 'Supabase environment configuration completed');

async function executeSqlDirect(scriptName, description) {
    printStatus('INFO', `Executing: ${description}`);
    printStatus('INFO', `Script: ${scriptName}`);

    try {
        const scriptPath = join(__dirname, scriptName);
        const sqlContent = readFileSync(scriptPath, 'utf8');
        printStatus('SUCCESS', `SQL file loaded (${sqlContent.length} characters)`);

        console.log(`${colors.YELLOW}\n========== SQL CONTENTS ==========${colors.NC}`);
        console.log(`Script: ${scriptName}`);
        console.log(`${colors.YELLOW}${sqlContent}${colors.NC}`);
        console.log(`${colors.BLUE}========== END SQL ==========${colors.NC}`);

        printStatus('INFO', 'Please copy and paste the SQL above into your Supabase SQL Editor to execute manually');
        return true;

    } catch (error) {
        printStatus('ERROR', `Error reading ${scriptName}: ${error.message}`);
        return false;
    }
}

// Test Supabase connection
async function testConnection() {
    printStatus('INFO', 'Testing Supabase connection...');
    try {
        // Try to execute a simple query to test connection
        const { data, error } = await supabase.from('_schemas').select('table_name').limit(1);

        if (error && error.code !== 'PGRST204') {
            // PGRST204 means table doesn't exist, but connection works
            throw error;
        }

        printStatus('SUCCESS', 'Supabase connection successful');
        return true;
    } catch (error) {
        printStatus('ERROR', `Cannot connect to Supabase: ${error.message}`);
        return false;
    }
}

async function createSowTransferTable() {
    try {
        // Test connection first
        if (!(await testConnection())) {
            process.exit(1);
        }

        // Show environment info
        printStatus('INFO', 'Environment Information:');
        console.log('  - Supabase URL: ' + supabaseUrl);
        console.log('  - Project Reference: ' + projectRef);
        console.log('  - Service Key: ' + supabaseServiceKey.substring(0, 20) + '...');

        // Execute the SQL creation script (display for manual execution)
        const script = 'sql/create_sow_document_transfers.sql';
        const success = await executeSqlDirect(script, 'Create SOW Document Transfers table');

        if (success) {
            console.log(`\n${colors.GREEN}==========================================${colors.NC}`);
            console.log('SOW DOCUMENT TRANSFERS TABLE CREATION');
            console.log('==========================================');
            console.log(`${colors.GREEN}SUCCESS: SQL script prepared for manual execution${colors.NC}`);
            console.log('');
            console.log(`${colors.BLUE}📋 TABLE DETAILS:${colors.NC}`);
            console.log('   📋 Name: sow_document_transfers');
            console.log('   🗂️  Schema: public');
            console.log('   🔑 Primary Key: id (UUID)');
            console.log('   🔗 Foreign Key: scope_of_work_id → scope_of_work(id)');
            console.log('   📋 Document Types: purchase_order, work_order, service_order');
            console.log('');
            console.log(`${colors.BLUE}🔧 NEXT STEPS:${colors.NC}`);
            console.log('1. Copy the SQL above and execute it in your Supabase dashboard');
            console.log('2. The SOW Transfer Modal is now ready for use');
            console.log('3. Test the orange "Transfer" button on SOW table rows');
            console.log('4. Verify HTML document generation and action buttons');
            console.log('5. Check database storage of transfer records');
            console.log('');
            console.log(`${colors.YELLOW}🔍 TO EXECUTE THE SQL:${colors.NC}`);
            console.log('   Go to: https://app.supabase.com/project/' + projectRef);
            console.log('   Navigate to: SQL Editor');
            console.log('   Paste the SQL content above');
            console.log('   Click: "Run" or "Execute"');
            console.log('');
        } else {
            printStatus('ERROR', 'Table creation script preparation failed');
            process.exit(1);
        }

    } catch (error) {
        printStatus('ERROR', `Table creation process failed: ${error.message}`);
        process.exit(1);
    }
}

// Run the table creation
createSowTransferTable();
