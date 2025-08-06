const fs = require('fs');
const path = require('path');

// Read the CSV file
const csvPath = '/Users/alistairtennant/Downloads/pages_rows (22).csv';
const csvData = fs.readFileSync(csvPath, 'utf8');

// Split into lines
const lines = csvData.split('\n');
const header = lines[0];
const records = lines.slice(1).filter(line => line.trim() !== '');

// Keep track of seen combinations to remove duplicates
const seen = new Set();
const cleanedRecords = [];

// Process each record
for (const record of records) {
    const fields = record.split(',');
    if (fields.length < 6) continue;
    
    // Extract page_prefix, page_name, and organization_id
    const pagePrefix = fields[1];
    const pageName = fields[2];
    const organizationId = fields[5];
    
    // Create a unique key for this combination
    const key = `${pagePrefix},${pageName},${organizationId}`;
    
    // If we haven't seen this combination before, keep it
    if (!seen.has(key)) {
        seen.add(key);
        cleanedRecords.push(record);
    }
}

// Write the cleaned data to a new file
const outputPath = '/Users/_PropAI/simandou-ai-bundle/temp/cleaned_pages.csv';
const outputData = header + '\n' + cleanedRecords.join('\n');
fs.writeFileSync(outputPath, outputData);

console.log(`Original records: ${records.length}`);
console.log(`Cleaned records: ${cleanedRecords.length}`);
console.log(`Removed duplicates: ${records.length - cleanedRecords.length}`);
console.log(`Output written to: ${outputPath}`);
