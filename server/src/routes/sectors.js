import express from 'express';
import { getSupabaseClient } from '../utils/supabaseClient.js';
// Removed unused imports: getCustomerConfig, getCustomerId from '../../app.js'
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to get Supabase client (with bypass support)
const getSupabase = (req) => {
    return getSupabaseClient();
};

// Helper to generate a 5-digit prefix
const generateFiveDigitPrefix = (num) => {
    return String(num).padStart(5, '0');
};

// Helper to slugify a string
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

// Helper to generate page component name
const generatePageComponentName = (pageName) => {
    return pageName.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '') + 'Page';
};

// GET /api/sectors - Get all sectors
router.get('/', async (req, res) => {
    let client;
    try {
        console.log('[SECTORS API] GET /api/sectors - Request received');
        client = getSupabase(req);
        console.log('[SECTORS API] Supabase client obtained successfully');

        console.log('[SECTORS API] Executing select query...');
        const { data, error } = await client
            .from('sectors')
            .select('*')
            .order('sector_name');

        console.log(`[SECTORS API] Query executed - Data: ${data ? data.length : 0} records, Error:`, error);

        if (error) {
            console.error('[SECTORS API] Supabase query error:', {
                message: error.message,
                code: error.code,
                hint: error.hint,
                details: error.details
            });
            return res.status(500).json({
                error: 'Failed to fetch sectors',
                details: error.message,
                code: error.code
            });
        }

        console.log('[SECTORS API] Success! Returning data...');
        res.json({ sectors: data || [] });
    } catch (error) {
        console.error('[SECTORS API] Unexpected error:', {
            message: error.message,
            stack: error.stack
        });
        res.status(500).json({
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// POST /api/generate-sector-code
router.post('/generate-sector-code', async (req, res) => {
    const { selectedSectorId, sectorName, rangeStart, rangeEnd, initialAccordionStructure, pageDescriptions } = req.body;
    let client;
    try {
        client = getSupabase(req);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    let sectorIdToUse = selectedSectorId;
    let actualSectorName = sectorName;
    let actualRangeStart = rangeStart;
    let actualRangeEnd = rangeEnd;
    let instructions = '';
    const filesToCreate = [];
    const accordionUpdates = [];
    const imageFilesToCreate = [];

    try {
        if (!selectedSectorId) {
            // Creating a new sector
            if (!sectorName || !rangeStart || !rangeEnd) {
                return res.status(400).json({ error: 'Sector name, range start, and range end are required for new sector creation.' });
            }

            const { data: existingSector, error: fetchError } = await client
                .from('sectors')
                .select('sector_id')
                .eq('sector_name', sectorName)
                .single();

            if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 means no rows found
                throw new Error(`Database error checking existing sector: ${fetchError.message}`);
            }

            if (existingSector) {
                return res.status(409).json({ error: `Sector with name '${sectorName}' already exists.` });
            }

            const { data: newSector, error: insertError } = await client
                .from('sectors')
                .insert([{ sector_name: sectorName, page_number_prefix_start: rangeStart, page_number_prefix_end: rangeEnd }])
                .select()
                .single();

            if (insertError) {
                throw new Error(`Failed to insert new sector into database: ${insertError.message}`);
            }
            sectorIdToUse = newSector.sector_id;
            actualSectorName = newSector.sector_name;
            actualRangeStart = newSector.page_number_prefix_start;
            actualRangeEnd = newSector.page_number_prefix_end;
            instructions += `New sector '${actualSectorName}' (ID: ${sectorIdToUse}) created in database with prefix range ${generateFiveDigitPrefix(actualRangeStart)}-${generateFiveDigitPrefix(actualRangeEnd)}.\n`;
        } else {
            // Adding pages to an existing sector
            const { data: existingSector, error: fetchError } = await client
                .from('sectors')
                .select('*')
                .eq('sector_id', selectedSectorId)
                .single();

            if (fetchError) {
                throw new Error(`Database error fetching existing sector: ${fetchError.message}`);
            }
            if (!existingSector) {
                return res.status(404).json({ error: `Sector with ID '${selectedSectorId}' not found.` });
            }
            actualSectorName = existingSector.sector_name;
            actualRangeStart = existingSector.page_number_prefix_start;
            actualRangeEnd = existingSector.page_number_prefix_end;
            instructions += `Adding pages to existing sector '${actualSectorName}' (ID: ${sectorIdToUse}) with prefix range ${generateFiveDigitPrefix(actualRangeStart)}-${generateFiveDigitPrefix(actualRangeEnd)}.\n`;
        }

        // Generate pages and accordion structure
        let currentPrefix = actualRangeStart;
        const pagesData = [];

        for (const pageDesc of pageDescriptions) {
            const pageTitle = pageDesc;
            const pageName = slugify(pageDesc);
            const pagePrefix = generateFiveDigitPrefix(currentPrefix);
            const pageComponentName = generatePageComponentName(pageDesc);

            // Paths for the new files
            const htmlPath = `client/public/pages/${pagePrefix}-${pageName}/${pagePrefix}-${pageName}.html`;
            const jsPath = `client/src/pages/${pagePrefix}-${pageName}/components/${pagePrefix}-${pageComponentName}.js`;
            const cssPath = `client/src/common/css/pages/${pagePrefix}-${pageName}/${pagePrefix}-pages-style.css`;
            const imagePath = `client/public/assets/default/${pagePrefix}.png`;

            // Fetch templates
            const [htmlContent, jsContent, cssContent] = await Promise.all([
                fs.readFile(path.join(process.cwd(), 'server/templates/page_templates/page.html'), 'utf8'),
                fs.readFile(path.join(process.cwd(), 'server/templates/page_templates/page.js'), 'utf8'),
                fs.readFile(path.join(process.cwd(), 'server/templates/page_templates/page.css'), 'utf8'),
            ]);

            // Replace placeholders in templates
            const filledHtml = htmlContent
                .replace(/PAGE_TITLE/g, pageTitle)
                .replace(/PAGE_PREFIX/g, pagePrefix)
                .replace(/PAGE_NAME/g, pageName)
                .replace(/PAGE_COMPONENT_NAME/g, pageComponentName);

            const filledJs = jsContent
                .replace(/PAGE_COMPONENT_NAME/g, pageComponentName)
                .replace(/PAGE_TITLE/g, pageTitle)
                .replace(/PAGE_PREFIX/g, pagePrefix)
                .replace(/PAGE_NAME/g, pageName);

            const filledCss = cssContent
                .replace(/PAGE_PREFIX/g, pagePrefix)
                .replace(/PAGE_NAME/g, pageName);

            filesToCreate.push(
                { path: htmlPath, content: filledHtml },
                { path: jsPath, content: filledJs },
                { path: cssPath, content: filledCss }
            );

            // Create dummy PNG image
            // A minimal valid PNG (1x1 transparent pixel)
            const dummyPngContent = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
            imageFilesToCreate.push({ path: imagePath, content: dummyPngContent, encoding: 'base64' });


            pagesData.push({
                pageTitle,
                pageName,
                pagePrefix,
                pageComponentName,
                htmlPath,
                jsPath,
                cssPath,
                imagePath
            });

            // Prepare accordion update
            accordionUpdates.push({
                id: `accordion-button-${pagePrefix}`,
                title: pageTitle,
                optionId: parseInt(pagePrefix, 10), // Use prefix as optionId
                order: parseInt(pagePrefix, 10),
                links: [`${pagePrefix}-${pageName}.html`],
                sector: slugify(actualSectorName),
                allowedOrganizations: ["Templates - All", "Simandou"] // Default, can be refined later
            });

            currentPrefix++;
            if (currentPrefix > actualRangeEnd) {
                throw new Error(`Exceeded page number prefix range for sector ${actualSectorName}. Max is ${actualRangeEnd}.`);
            }
        }

        // Instructions for creating files
        instructions += "\n**Files to Create/Update:**\n";
        filesToCreate.forEach(file => {
            instructions += `- \`${file.path}\`\n`;
        });
        imageFilesToCreate.forEach(file => {
            instructions += `- \`${file.path}\` (Dummy PNG)\n`;
        });

        // Instructions for accordion updates
        instructions += "\n**Accordion Configuration Updates (add to `client/src/common/js/ui/00200-ui-display-mappings.js`):**\n";
        instructions += "```javascript\n";
        accordionUpdates.forEach(update => {
            instructions += `  '${update.id}': {\n`;
            instructions += `    title: '${update.title}',\n`;
            instructions += `    optionId: ${update.optionId},\n`;
            instructions += `    order: ${update.order},\n`;
            instructions += `    links: ['${update.links[0]}'],\n`;
            instructions += `    sector: '${update.sector}',\n`;
            instructions += `    allowedOrganizations: ${JSON.stringify(update.allowedOrganizations)},\n`;
            instructions += `  },\n`;
        });
        instructions += "```\n";

        instructions += "\n**Next Steps:**\n";
        instructions += "1. **Apply File Changes:** Use the `write_to_file` tool for each file listed above.\n";
        instructions += "2. **Update `00200-ui-display-mappings.js`:** Use the `replace_in_file` tool to add the new accordion configurations.\n";
        instructions += "3. **Rebuild Client:** Run `cd client && npm run build` to compile new pages.\n";
        instructions += "4. **Verify:** Check the UI to ensure new pages appear in the accordion under the correct sector.\n";

        res.json({
            message: `Sector and page generation initiated.`,
            instructions: instructions,
            filesToCreate: filesToCreate,
            imageFilesToCreate: imageFilesToCreate,
            accordionUpdates: accordionUpdates,
            newSectorId: sectorIdToUse,
            newSectorName: actualSectorName
        });

    } catch (error) {
        console.error('Error in /api/generate-sector-code:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
