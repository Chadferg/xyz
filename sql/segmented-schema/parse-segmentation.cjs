#!/usr/bin/env node

const fs = require('fs');

// Read the current schema file
const schemaData = JSON.parse(fs.readFileSync('current-supabase-schema.json', 'utf8'));

// Categorize tables
const segments = {
    'a_000000-001000': [],
    'a_001001-plus': [],
    'b-m-series': [],
    'n-z-series': [],
    'system': []
};

// Function to extract number from table name
function extractTableNumber(tableName) {
    const match = tableName.match(/^a_(\d+)_/);
    return match ? parseInt(match[1]) : null;
}

// Categorize each table
schemaData.tables.forEach(table => {
    const tableName = table.table_name;
    
    // A-series tables with numbers
    const tableNumber = extractTableNumber(tableName);
    
    if (tableNumber !== null) {
        if (tableNumber >= 0 && tableNumber <= 1000) {
            segments['a_000000-001000'].push(table);
        } else if (tableNumber > 1000) {
            segments['a_001001-plus'].push(table);
        }
    } 
    // System tables (auth, pgsodium, net, etc.)
    else if (tableName.startsWith('auth.') || 
             tableName.startsWith('pgsodium.') || 
             tableName.startsWith('net.') ||
             tableName.includes('_relay_') ||
             tableName.includes('_sso_') ||
             tableName.includes('_mfa_') ||
             tableName.includes('_sessions_')) {
        segments['system'].push(table);
    }
    // B-M series
    else if (/^[b-mB-M]/.test(tableName)) {
        segments['b-m-series'].push(table);
    }
    // N-Z series
    else if (/^[n-zN-Z]/.test(tableName)) {
        segments['n-z-series'].push(table);
    }
    // Remaining A-series without numbers go to A-segment
    else if (tableName.startsWith('a_')) {
        segments['a_001001-plus'].push(table);
    }
    // Everything else goes to B-M for now
    else {
        segments['b-m-series'].push(table);
    }
});

// Write segmented JSON files
Object.keys(segments).forEach(segment => {
    const segmentData = { tables: segments[segment] };
    const outputPath = `sql/segmented-schema/${segment}/tables.json`;
    fs.writeFileSync(outputPath, JSON.stringify(segmentData, null, 2));
    console.log(`Created ${outputPath} with ${segments[segment].length} tables`);
});

console.log('\nSegmentation Summary:');
Object.keys(segments).forEach(segment => {
    console.log(`${segment}: ${segments[segment].length} tables`);
});
