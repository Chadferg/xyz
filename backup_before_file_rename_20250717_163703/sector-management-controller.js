// server/src/controllers/sector-management-controller.js
console.log("[SectorManagementController] Module loaded."); // Added for debugging
import { promises as fs } from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { generateAccordionConfig as generateAccordionConfigScript } from '../../scripts/generateAccordionConfig.js'; // Import the script function

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase;
let isSupabaseInitialized = false;

if (supabaseUrl && (supabaseAnonKey || supabaseServiceKey)) {
  try {
    const supabaseKey = supabaseServiceKey || supabaseAnonKey;
    supabase = createClient(supabaseUrl, supabaseKey);
    isSupabaseInitialized = true;
    console.log('Supabase client initialized successfully in sector-management-controller');
  } catch (error) {
    console.error('Error initializing Supabase client in sector-management-controller:', error);
  }
} else {
  console.warn('Supabase URL or Anon Key/Service Key is missing in sector-management-controller. Supabase functionality will be limited.');
}

// Helper to format page numbers to 5 digits
const formatPageNumber = (num) => String(num).padStart(5, '0');

// Helper to generate a slug from a title
const slugify = (text) => {
    return text
        .toString()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-');
};

class SectorManagementController {
    constructor() {
        // No specific constructor logic needed for now, Supabase client is global
    }

    async generateSectorCode(req, res) {
        const { sectorName, sectorId, rangeStart, rangeEnd, initialAccordionStructure } = req.body;

        if (!sectorName || !sectorId || typeof rangeStart === 'undefined' || typeof rangeEnd === 'undefined' || !initialAccordionStructure) {
            return res.status(400).json({ error: 'Missing required parameters for sector code generation.' });
        }

        if (!isSupabaseInitialized) {
            console.error("[SectorManagementController] Supabase client not initialized.");
            return res.status(500).json({ error: "Database connection not available." });
        }

        try {
            // 1. Update client/src/common/js/ui/0200-ui-display-mappings.js
            const mappingsPath = path.resolve(process.cwd(), 'client/src/common/js/ui/0200-ui-display-mappings.js');
            let mappingsContent = await fs.readFile(mappingsPath, 'utf8');

            // Add new sector definition
            const newSectorDef = `    ${sectorId}: { id: '${sectorId}', title: '${sectorName}', rangeStart: ${rangeStart}, rangeEnd: ${rangeEnd} },`;
            mappingsContent = mappingsContent.replace(
                /(\s*sectors: \{\n)/,
                `$1${newSectorDef}\n`
            );

            // Parse initialAccordionStructure (text representation) and convert to JSON
            const generatedAccordionConfig = await generateAccordionConfigScript(initialAccordionStructure, sectorId);

            // Append generated accordion config to sectionMappings
            // This requires finding the end of the sectionMappings object and inserting before the final '};'
            // A more robust way would be to parse the JS as an AST, but for now, string manipulation.
            const sectionMappingsEndRegex = /(\n\}\;)/; // Matches the closing of the sectionMappings object
            let newSectionsString = '';
            for (const [key, value] of Object.entries(generatedAccordionConfig)) {
                newSectionsString += `\n  "${key}": ${JSON.stringify(value, null, 2)},`;
            }
            // Remove the trailing comma from the last entry if it's the only one, or if it's the last before the closing brace
            newSectionsString = newSectionsString.replace(/,\s*$/, ''); // Remove trailing comma if any

            mappingsContent = mappingsContent.replace(
                sectionMappingsEndRegex,
                `${newSectionsString}\n$1`
            );
            
            await fs.writeFile(mappingsPath, mappingsContent, 'utf8');
            console.log(`Updated ${mappingsPath} with new sector definition and accordion structure.`);

            // 2. Create new sector-specific page directories and boilerplate files
            const pageBaseDir = path.resolve(process.cwd(), 'client/src/pages');
            const publicPageBaseDir = path.resolve(process.cwd(), 'client/public/pages');
            
            // Example: Create a boilerplate "Administration" page for the new sector
            const adminPageNumber = formatPageNumber(rangeStart + 102); // Example: 20102 for Legal Admin
            const adminPageSlug = slugify('administration');
            const adminPageDir = path.join(pageBaseDir, `${adminPageNumber}-${adminPageSlug}`);
            const adminPageComponentDir = path.join(adminPageDir, 'components');
            const adminPageHtmlDir = path.join(publicPageBaseDir, `${adminPageNumber}-${adminPageSlug}`);

            await fs.mkdir(adminPageComponentDir, { recursive: true });
            await fs.mkdir(adminPageHtmlDir, { recursive: true });

            // Create boilerplate React component
            const componentContent = `
import React from 'react';

export const ${sectorName}AdministrationPage = () => {
  return (
    <div>
      <h1>${sectorName} Administration Page (${adminPageNumber})</h1>
      <p>This is the administration page for the ${sectorName} sector.</p>
    </div>
  );
};
`;
            await fs.writeFile(path.join(adminPageComponentDir, `${adminPageNumber}-${adminPageSlug}-page.js`), componentContent, 'utf8');

            // Create boilerplate HTML file
            const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${sectorName} Administration</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="/css/main.css">
</head>
<body>
    <div id="root"></div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
`;
            await fs.writeFile(path.join(adminPageHtmlDir, `${adminPageNumber}-${adminPageSlug}.html`), htmlContent, 'utf8');
            console.log(`Created boilerplate Administration page for ${sectorName} sector.`);

            // 3. Generate initial chatbot and modal configurations for the new sector
            // Example: Add a default chatbot for the new admin page
            const defaultChatbot = {
                page: adminPageNumber,
                state: 'workspace',
                flow_id: 'default-flow-id-for-new-sector', // Placeholder
                sector: sectorId
            };
            const { data: chatbotData, error: chatbotError } = await supabase
                .from('chatbots')
                .insert([defaultChatbot])
                .select();

            if (chatbotError) {
                console.error(`Error inserting default chatbot for new sector ${sectorId}:`, chatbotError);
            } else {
                console.log(`Added default chatbot for ${sectorName} sector.`);
            }

            // Example: Add a default modal for the new admin page
            const defaultModal = {
                modal_key: `A-${adminPageNumber}-01-001-admin-modal`,
                display_name: `${sectorName} Admin Modal`,
                component_path: `@pages/${adminPageNumber}-${adminPageSlug}/components/${adminPageNumber}-${adminPageSlug}-page.js`, // Points to the new page component
                target_page_prefix: adminPageNumber,
                target_state: 'default',
                chatbot_id: defaultChatbot.flow_id, // Link to the default chatbot
                sector: sectorId
            };
            const { data: modalData, error: modalError } = await supabase
                .from('modal_configurations')
                .insert([defaultModal])
                .select();

            if (modalError) {
                console.error(`Error inserting default modal for new sector ${sectorId}:`, modalError);
            } else {
                console.log(`Added default modal for ${sectorName} sector.`);
            }

            res.json({ success: true, message: `Sector "${sectorName}" and associated files/configs generated successfully.` });

        } catch (error) {
            console.error('Error generating sector code:', error);
            res.status(500).json({ error: error.message });
        }
    }

    async applyDatabaseMigration(req, res) {
        console.log("[SectorManagementController] applyDatabaseMigration called (dummy).");
        res.status(200).json({ message: "Dummy applyDatabaseMigration called." });
    }

    async generateAccordionConfigFromText(req, res) {
        const { inputText, sectorId } = req.body;

        if (!inputText || !sectorId) {
            return res.status(400).json({ error: 'Missing required parameters: inputText and sectorId.' });
        }

        try {
            const generatedConfig = await generateAccordionConfigScript(inputText, sectorId);
            res.json({ success: true, config: generatedConfig });
        } catch (error) {
            console.error('Error generating accordion configuration from text:', error);
            res.status(500).json({ error: error.message });
        }
    }
}

export default new SectorManagementController();
