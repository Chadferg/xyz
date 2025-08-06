import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

// Force reload of environment variables
const envConfig = dotenv.config({ override: true });
if (envConfig.error) {
    throw envConfig.error;
}

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Environment check:');
console.log('SUPABASE_URL:', supabaseUrl);
console.log('SUPABASE_KEY length:', supabaseKey ? supabaseKey.length : 0);

console.log('Script starting...');

async function runPythonScript(pdfPath) {
    const scriptPath = path.join(__dirname, '../python/extract_text.py');
    const command = `python "${scriptPath}" "${pdfPath}"`;
    console.log('Executing command:', command);
    
    try {
        const { stdout, stderr } = await execAsync(command);
        console.log('Python stdout:', stdout);
        console.log('Python stderr:', stderr);
        return { stdout, stderr, error: null };
    } catch (error) {
        console.log('Python script error:', error);
        return {
            stdout: error.stdout || '',
            stderr: error.stderr || '',
            error
        };
    }
}

async function uploadToSupabase(data) {
    console.log('Uploading to Supabase...');
    try {
        const headers = {
            'Content-Type': 'application/json',
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Prefer': 'return=representation' // Changed to get full response
        };

        console.log('Request details:');
        console.log('URL:', `${supabaseUrl}/rest/v1/a_2075_inspection_data`);
        console.log('Headers:', {
            ...headers,
            'apikey': '***', // Hide sensitive data in logs
            'Authorization': '***'
        });
        
        const response = await fetch(`${supabaseUrl}/rest/v1/a_2075_inspection_data`, {
            method: 'POST',
            headers,
            body: JSON.stringify(data)
        });

        const responseText = await response.text();
        console.log('Supabase raw response:', responseText);

        if (!response.ok) {
            console.error('Supabase response:', {
                status: response.status,
                statusText: response.statusText,
                body: responseText
            });
            throw new Error(`Failed to upload to Supabase: ${responseText}`);
        }

        try {
            const result = JSON.parse(responseText);
            console.log('Successfully uploaded to Supabase:', result);
            return result;
        } catch (e) {
            // If response is empty or not JSON, but status was ok, consider it successful
            if (response.ok) {
                console.log('Successfully uploaded to Supabase (no content)');
                return true;
            }
            throw e;
        }
    } catch (error) {
        console.error('Supabase upload error:', error);
        throw error;
    }
}

async function processFile(filePath) {
    console.log(`\nProcessing file: ${filePath}`);
    
    // Create parsed_results directory if it doesn't exist
    const parsedResultsDir = path.join(process.cwd(), 'parsed_results');
    if (!fs.existsSync(parsedResultsDir)) {
        console.log('Creating parsed_results directory');
        fs.mkdirSync(parsedResultsDir);
    }
    
    // Run Python script
    const result = await runPythonScript(filePath);
    
    // Try to parse the output
    if (result.stdout) {
        try {
            const extractedData = JSON.parse(result.stdout);
            console.log('Parsed result:', extractedData);

            if (extractedData.success) {
                // Generate unique ID
                const source_id_key = `inspection_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                
                // Extract filename without extension
                const fileName = path.basename(filePath, '.pdf');

                // Prepare data for Supabase
                const inspectionData = {
                    id: source_id_key,
                    inspection_date: new Date().toISOString(),
                    inspector_name: 'System Import',
                    inspection_type: 'Fault Report',
                    location: fileName.split('__')[0].replace(/_/g, ' '),
                    status: 'Imported',
                    findings: extractedData.text,
                    recommendations: '',
                    company: 'System Import',
                    project: 'PDF Import',
                    contract_type: 'System',
                    attachments: JSON.stringify([{ path: filePath }]),
                    metadata: JSON.stringify({
                        original_filename: fileName,
                        import_date: new Date().toISOString(),
                        ...extractedData.metadata
                    }),
                    source_id_key
                };

                console.log('Data to upload:', JSON.stringify(inspectionData, null, 2));

                // Upload to Supabase
                await uploadToSupabase(inspectionData);
                return true;
            }
        } catch (err) {
            console.error('Error processing file:', err);
        }
    }
    
    return false;
}

async function main() {
    try {
        // Look for PDFs in uploads directory
        const uploadsDir = path.join(process.cwd(), 'uploads');
        console.log('Looking for PDFs in:', uploadsDir);
        
        const files = fs.readdirSync(uploadsDir);
        console.log('Found files:', files.length);
        
        // Get first two PDF files
        const pdfFiles = files
            .filter(file => file.toLowerCase().endsWith('.pdf'))
            .slice(0, 2);
            
        console.log('PDF files to process:', pdfFiles);

        let successCount = 0;
        let failureCount = 0;

        // Process each file
        for (const file of pdfFiles) {
            const filePath = path.join(uploadsDir, file);
            const success = await processFile(filePath);
            if (success) {
                console.log(`Successfully processed ${file}`);
                successCount++;
            } else {
                console.log(`Failed to process ${file}`);
                failureCount++;
            }
        }

        console.log('\nProcessing complete:');
        console.log(`Successfully processed: ${successCount} files`);
        console.log(`Failed to process: ${failureCount} files`);
    } catch (error) {
        console.error('Error in main:', error);
    }
}

// Execute the script
main().catch(error => {
    console.error('Top-level error:', error);
    process.exit(1);
});
