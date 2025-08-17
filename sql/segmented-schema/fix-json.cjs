#!/usr/bin/env node

const fs = require('fs');

// Read the file content
let content = fs.readFileSync('current-supabase-schema.json', 'utf8');

// Find the problematic area and fix it
// The file is truncated at the "a_001500_hr_candidate_evaluation" table
// We need to properly close the JSON structure

// Find the last complete table entry and close the array properly
const lastTableEnd = content.lastIndexOf('}'); // Find last closing brace
const beforeLast = content.substring(0, lastTableEnd);
const afterLast = content.substring(lastTableEnd);

// Check if we need to add closing brackets
if (!content.trim().endsWith(']}')) {
    // Add the missing closing structure
    content = beforeLast + '}\n  ]\n}';
}

// Write the fixed content
fs.writeFileSync('current-supabase-schema.json', content);
console.log('JSON file fixed and saved');
