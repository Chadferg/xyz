import express from 'express';
import { promises as fs } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { sectionMappings } from '../../../client/src/common/js/config/00200-ui-display-mappings.js';
import { createClient } from '@supabase/supabase-js';
import { getCustomerConfig } from '../../app.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to get Supabase client
const getSupabase = (req) => {
    const config = getCustomerConfig(req.customerId, req);
    if (!config.url || !config.anonKey) {
        throw new Error('Supabase configuration missing.');
    }
    return createClient(config.url, config.anonKey);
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


/**
 * Create directories
 * POST /api/create-directories
 */
router.post('/create-directories', async (req, res) => {
    try {
        const { paths } = req.body;
        if (!Array.isArray(paths)) {
            return res.status(400).json({ error: 'Paths must be an array' });
        }

        // Create each directory
        for (const dirPath of paths) {
            const fullPath = path.join(process.cwd(), dirPath);
            await fs.mkdir(fullPath, { recursive: true });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Error creating directories:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Get template file
 * GET /api/get-template/:filename
 */
router.get('/get-template/:filename', async (req, res) => {
    try {
        const { filename } = req.params;
        
        // Map the requested filename to the actual template file
        let templateFile;
        if (filename.endsWith('.html')) {
            templateFile = 'page_templates/page.html';
        } else if (filename.endsWith('.js')) {
            templateFile = 'page_templates/page.js';
        } else if (filename.endsWith('.css')) {
            templateFile = 'page_templates/page.css';
        } else {
            throw new Error('Invalid template file requested');
        }
        
        const templatePath = path.join(process.cwd(), 'server/templates', templateFile);
        
        // Read template
        let content = await fs.readFile(templatePath, 'utf8');

        // Get section info from query params
        const { pageTitle, pageName, pagePrefix, pageComponentName } = req.query;

        // Replace placeholders
        content = content
            .replace(/PAGE_TITLE/g, pageTitle)
            .replace(/PAGE_NAME/g, pageName.toLowerCase())
            .replace(/PAGE_PREFIX/g, pagePrefix)
            .replace(/PAGE_COMPONENT_NAME/g, pageComponentName);

        res.send(content);
    } catch (error) {
        console.error('Error reading template:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Create files
 * POST /api/create-files
 */
router.post('/create-files', async (req, res) => {
    try {
        const { files } = req.body;
        if (!Array.isArray(files)) {
            return res.status(400).json({ error: 'Files must be an array' });
        }

        // Create each file
        for (const file of files) {
            const fullPath = path.join(process.cwd(), file.path);
            
            // Ensure directory exists
            await fs.mkdir(path.dirname(fullPath), { recursive: true });
            
            // Write file
            await fs.writeFile(fullPath, file.content, 'utf8');
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Error creating files:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Duplicate sector pages
 * POST /api/duplicate-sector-pages
 */
router.post('/duplicate-sector-pages', async (req, res) => {
    const { sourceSectorId, targetSectorId, pageDescriptions, newPrefixStart, newPrefixEnd } = req.body;
    let client;
    try {
        client = getSupabase(req);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    if (!sourceSectorId || !targetSectorId || !pageDescriptions || !Array.isArray(pageDescriptions) || pageDescriptions.length === 0 || newPrefixStart === undefined || newPrefixEnd === undefined) {
        return res.status(400).json({ error: 'Missing required parameters for page duplication.' });
    }

    const filesToCreate = [];
    const imageFilesToCreate = [];
    const accordionUpdates = [];
    let instructions = '';

    try {
        // 1. Fetch source and target sector details
        const { data: sourceSector, error: sourceError } = await client
            .from('sectors')
            .select('*')
            .eq('sector_id', sourceSectorId)
            .single();

        if (sourceError || !sourceSector) {
            throw new Error(`Source sector with ID '${sourceSectorId}' not found: ${sourceError?.message}`);
        }

        const { data: targetSector, error: targetError } = await client
            .from('sectors')
            .select('*')
            .eq('sector_id', targetSectorId)
            .single();

        if (targetError || !targetSector) {
            throw new Error(`Target sector with ID '${targetSectorId}' not found: ${targetError?.message}`);
        }

        instructions += `Duplicating pages from '${sourceSector.sector_name}' to '${targetSector.sector_name}'.\n`;
        instructions += `New prefix range: ${generateFiveDigitPrefix(newPrefixStart)}-${generateFiveDigitPrefix(newPrefixEnd)}.\n\n`;

        let currentNewPrefix = newPrefixStart;

        for (const pageDesc of pageDescriptions) {
            // Handle parent > child format for sub-pages
            let parentPageName = null;
            let actualPageName = pageDesc;
            
            if (pageDesc.includes(' > ')) {
                const parts = pageDesc.split(' > ');
                parentPageName = parts[0].trim();
                actualPageName = parts[1].trim();
            }

            const slugifiedPageName = slugify(actualPageName);
            const pageComponentName = generatePageComponentName(actualPageName);

            // Query the database to find the source page details
            const { data: sourcePages, error: sourcePagesError } = await client
                .from('pages')
                .select('*')
                .eq('sector_id', sourceSectorId)
                .ilike('page_name', `%${actualPageName}%`);

            if (sourcePagesError || !sourcePages || sourcePages.length === 0) {
                instructions += `Warning: Page '${actualPageName}' not found in database for source sector '${sourceSector.sector_name}'. Skipping.\n`;
                continue;
            }

            // If multiple matches, prefer exact match or first result
            const sourcePage = sourcePages.find(p => p.page_name.toLowerCase() === actualPageName.toLowerCase()) || sourcePages[0];
            const sourcePagePrefix = sourcePage.page_prefix;

            if (currentNewPrefix > newPrefixEnd) {
                throw new Error(`Exceeded new page number prefix range for target sector ${targetSector.sector_name}. Max is ${newPrefixEnd}.`);
            }

            const newPagePrefix = generateFiveDigitPrefix(currentNewPrefix);

            // Construct source file paths
            const sourceHtmlPath = path.join(process.cwd(), `client/public/pages/${sourcePagePrefix}-${slugifiedPageName}/${sourcePagePrefix}-${slugifiedPageName}.html`);
            const sourceJsPath = path.join(process.cwd(), `client/src/pages/${sourcePagePrefix}-${slugifiedPageName}/components/${sourcePagePrefix}-${pageComponentName}.js`);
            const sourceCssPath = path.join(process.cwd(), `client/src/common/css/pages/${sourcePagePrefix}-${slugifiedPageName}/${sourcePagePrefix}-pages-style.css`);

            // Read source file contents
            let htmlContent = '';
            let jsContent = '';
            let cssContent = '';

            try {
                htmlContent = await fs.readFile(sourceHtmlPath, 'utf8');
            } catch (err) {
                console.warn(`HTML file not found for ${pageDesc} at ${sourceHtmlPath}. Skipping HTML duplication.`);
            }
            try {
                jsContent = await fs.readFile(sourceJsPath, 'utf8');
            } catch (err) {
                console.warn(`JS file not found for ${pageDesc} at ${sourceJsPath}. Skipping JS duplication.`);
            }
            try {
                cssContent = await fs.readFile(sourceCssPath, 'utf8');
            } catch (err) {
                console.warn(`CSS file not found for ${pageDesc} at ${sourceCssPath}. Skipping CSS duplication.`);
            }

            // Replace old prefixes and sector names with new ones
            const replacePrefixes = (content) => {
                let modifiedContent = content.replace(new RegExp(sourcePagePrefix, 'g'), newPagePrefix);
                // Replace old sector name with new sector name in allowedOrganizations if applicable
                if (sourceSector.sector_name.includes('Template') && targetSector.sector_name.includes('Template')) {
                    modifiedContent = modifiedContent.replace(new RegExp(sourceSector.sector_name, 'g'), targetSector.sector_name);
                } else if (sourceSector.sector_name.includes('Template') && !targetSector.sector_name.includes('Template')) {
                    // If duplicating from template to non-template, remove template organization and add target organization
                    modifiedContent = modifiedContent.replace(/"Template - EPCM"/g, `"${targetSector.sector_name}"`);
                    modifiedContent = modifiedContent.replace(/"Template - EPC"/g, `"${targetSector.sector_name}"`);
                    modifiedContent = modifiedContent.replace(/"Template - Contractor"/g, `"${targetSector.sector_name}"`);
                    modifiedContent = modifiedContent.replace(/"Template - Judicial"/g, `"${targetSector.sector_name}"`);
                }
                return modifiedContent;
            };

            const newHtmlContent = replacePrefixes(htmlContent);
            const newJsContent = replacePrefixes(jsContent);
            const newCssContent = replacePrefixes(cssContent);

            // Construct new file paths
            const newHtmlPath = `client/public/pages/${newPagePrefix}-${slugifiedPageName}/${newPagePrefix}-${slugifiedPageName}.html`;
            const newJsPath = `client/src/pages/${newPagePrefix}-${slugifiedPageName}/components/${newPagePrefix}-${pageComponentName}.js`;
            const newCssPath = `client/src/common/css/pages/${newPagePrefix}-${slugifiedPageName}/${newPagePrefix}-pages-style.css`;
            const newImagePath = `client/public/assets/default/${newPagePrefix}.png`;

            if (htmlContent) filesToCreate.push({ path: newHtmlPath, content: newHtmlContent });
            if (jsContent) filesToCreate.push({ path: newJsPath, content: newJsContent });
            if (cssContent) filesToCreate.push({ path: newCssPath, content: newCssContent });

            // Create dummy PNG image
            const dummyPngContent = Buffer.from('iVBORw0KGgoAAAANSUlEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
            imageFilesToCreate.push({ path: newImagePath, content: dummyPngContent, encoding: 'base64' });

            // Insert the new page into the database
            const { error: insertError } = await client
                .from('pages')
                .insert({
                    page_prefix: newPagePrefix,
                    page_name: actualPageName,
                    page_slug: slugifiedPageName,
                    sector_id: targetSectorId,
                    organization_id: sourcePage.organization_id, // Use same organization as source
                    parent_page_id: parentPageName ? null : null, // Will handle parent relationships later
                    display_order: sourcePage.display_order
                });

            if (insertError) {
                console.warn(`Failed to insert page ${actualPageName} into database:`, insertError);
            }

            // Prepare accordion update for the target sector
            const targetOrgMapping = {
                'org-organizations-epcm-uuid': 'Organizations - EPCM template',
                'org-organizations-contractor-uuid': 'Organizations - Contractor template',
                'org-organizations-judicial-uuid': 'Organizations - Judicial template',
                'org-organizations-all-uuid': 'Organizations - All templates'
            };

            const newAllowedOrganizations = [targetOrgMapping[sourcePage.organization_id] || targetSector.sector_name];

            accordionUpdates.push({
                id: `accordion-button-${newPagePrefix}`,
                title: actualPageName, // Use actual page name without ">" symbol
                optionId: parseInt(newPagePrefix, 10),
                order: parseInt(newPagePrefix, 10),
                links: [`${newPagePrefix}-${slugifiedPageName}.html`],
                sector: slugify(targetSector.sector_name),
                allowedOrganizations: newAllowedOrganizations
            });

            currentNewPrefix++;
        }

        // Automatically add Email Management and Document Control links to the target sector
        const emailDocControlPages = [
            {
                prefix: `E${generateFiveDigitPrefix(currentNewPrefix)}`,
                name: 'Email Management',
                slug: 'email-management'
            },
            {
                prefix: `D${generateFiveDigitPrefix(currentNewPrefix + 1)}`,
                name: 'Document Control', 
                slug: 'document-control'
            }
        ];

        for (const edPage of emailDocControlPages) {
            // Insert Email Management and Document Control pages into database
            const { error: insertError } = await client
                .from('pages')
                .insert({
                    page_prefix: edPage.prefix,
                    page_name: edPage.name,
                    page_slug: edPage.slug,
                    sector_id: targetSectorId,
                    organization_id: 'org-organizations-all-uuid', // Available to all organizations
                    parent_page_id: null,
                    display_order: 999 // Place at end
                });

            if (insertError) {
                console.warn(`Failed to insert ${edPage.name} page into database:`, insertError);
            } else {
                instructions += `✅ Added ${edPage.name} (${edPage.prefix}) to target sector.\n`;
            }
        }

        instructions += "\n";

        // Instructions for creating files
        instructions += "**Files to Create/Update:**\n";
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
            message: `Page duplication initiated.`,
            instructions: instructions,
            filesToCreate: filesToCreate,
            imageFilesToCreate: imageFilesToCreate,
            accordionUpdates: accordionUpdates,
        });

    } catch (error) {
        console.error('Error in /api/duplicate-sector-pages:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Add pages to existing sector - FIXED VERSION
 * POST /api/add-pages-to-sector
 */
router.post('/add-pages-to-sector', async (req, res) => {
    const { sectorId, pageDescriptions, organizationId } = req.body;
    let client;
    try {
        client = getSupabase(req);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    if (!sectorId || !pageDescriptions || !Array.isArray(pageDescriptions) || pageDescriptions.length === 0) {
        return res.status(400).json({ error: 'Missing required parameters for adding pages to sector.' });
    }

    // Input validation: check for newline characters in page descriptions
    const hasInvalidChars = pageDescriptions.some(desc => desc.includes('\n'));
    if (hasInvalidChars) {
        console.error(`❌ [ADD-PAGES] Invalid input: Page descriptions contain newline characters.`);
        return res.status(400).json({ error: 'Page descriptions cannot contain newline characters.' });
    }

    // Sanitize input: trim whitespace from page descriptions
    const sanitizedPageDescriptions = pageDescriptions.map(desc => desc.trim());

    console.log(`🔄 [ADD-PAGES] Starting add-pages-to-sector for sector: ${sectorId}`);
    console.log(`🔄 [ADD-PAGES] Page descriptions:`, sanitizedPageDescriptions);
    console.log(`🔄 [ADD-PAGES] Organization ID:`, organizationId);

    try {
        // Log the full request body for debugging
        console.log(`[ADD-PAGES] Full request body:`, req.body);
        // 1. Fetch sector details
        const { data: sector, error: sectorError } = await client
            .from('sectors')
            .select('*')
            .eq('sector_id', sectorId)
            .single();

        if (sectorError || !sector) {
            throw new Error(`Sector with ID '${sectorId}' not found: ${sectorError?.message}`);
        }

        console.log(`✅ [FIXED] Found sector: ${sector.sector_name}`);

        // 2. Find the next available prefix in the sector's range
        const { data: existingPages, error: pagesError } = await client
            .from('pages')
            .select('page_prefix, page_name, page_id, parent_page_id')
            .eq('sector_id', sectorId)
            .eq('organization_id', organizationId || 'org-organizations-all-uuid')
            .order('page_prefix', { ascending: false });

        if (pagesError) {
            throw new Error(`Error fetching existing pages: ${pagesError.message}`);
        }

        console.log(`📊 [FIXED] Found ${existingPages?.length || 0} existing pages in sector`);

        // Find the highest used prefix in the sector range
        let nextPrefix = sector.page_number_prefix_start;
        if (existingPages && existingPages.length > 0) {
            const highestPrefix = parseInt(existingPages[0].page_prefix, 10);
            if (highestPrefix >= sector.page_number_prefix_start && highestPrefix <= sector.page_number_prefix_end) {
                nextPrefix = highestPrefix + 1;
            }
        }

        console.log(`🔢 [FIXED] Next available prefix: ${nextPrefix}`);

        const addedPages = [];
        const parentChildRelationships = [];
        const requiredParents = new Map(); // Use Map to store parent info
        const processedPages = new Map(); // Track processed pages to avoid duplicates

        // First pass: analyze input and identify parent-child relationships
        console.log(`🔍 [FIXED] Analyzing page descriptions...`);
        for (const pageDesc of pageDescriptions) {
            if (pageDesc.includes(' > ')) {
                const parts = pageDesc.split(' > ');
                const parentPageName = parts[0].trim();
                const childPageName = parts[1].trim();
                
                console.log(`👨‍👩‍👧‍👦 [FIXED] Found parent-child: "${parentPageName}" > "${childPageName}"`);
                
                // Store parent info
                if (!requiredParents.has(parentPageName)) {
                    requiredParents.set(parentPageName, {
                        name: parentPageName,
                        children: []
                    });
                }
                requiredParents.get(parentPageName).children.push(childPageName);
            }
        }

        console.log(`📋 [FIXED] Required parents:`, Array.from(requiredParents.keys()));

        // Second pass: ensure parent pages exist (create or find existing)
        for (const [parentName, parentInfo] of requiredParents) {
            console.log(`🔍 [FIXED] Processing parent: "${parentName}"`);
            
            // Check if parent page is explicitly listed in pageDescriptions
            const parentExplicitlyListed = pageDescriptions.some(desc => 
                !desc.includes(' > ') && desc.trim().toLowerCase() === parentName.toLowerCase()
            );

            console.log(`📝 [FIXED] Parent "${parentName}" explicitly listed: ${parentExplicitlyListed}`);

            if (!parentExplicitlyListed) {
                // Check if parent page already exists in database
                const { data: existingParentPages, error: checkError } = await client
                    .from('pages')
                    .select('*')
                    .eq('sector_id', sectorId)
                    .eq('organization_id', organizationId || 'org-organizations-all-uuid')
                    .eq('page_name', parentName);

                if (checkError) {
                    console.warn(`⚠️ [FIXED] Error checking for existing parent page ${parentName}:`, checkError);
                }

                if (existingParentPages && existingParentPages.length > 0) {
                    const existingParentPage = existingParentPages[0];
                    console.log(`✅ [FIXED] Parent page '${parentName}' already exists (ID: ${existingParentPage.page_id})`);
                    
                    addedPages.push({
                        ...existingParentPage,
                        originalDescription: parentName,
                        parentPageName: null,
                        isSubPage: false,
                        isExisting: true
                    });
                    processedPages.set(parentName.toLowerCase(), existingParentPage);
                } else {
                    // Create the parent page
                    if (nextPrefix > sector.page_number_prefix_end) {
                        throw new Error(`Exceeded sector prefix range. Max is ${sector.page_number_prefix_end}.`);
                    }

                    const newPagePrefix = generateFiveDigitPrefix(nextPrefix);
                    const slugifiedPageName = slugify(parentName);

                    console.log(`🆕 [FIXED] Creating parent page: "${parentName}" with prefix ${newPagePrefix}`);

                    const { data: insertedParentPage, error: insertError } = await client
                        .from('pages')
                        .insert({
                            page_prefix: newPagePrefix,
                            page_name: parentName,
                            page_slug: slugifiedPageName,
                            sector_id: sectorId,
                            organization_id: organizationId || 'org-organizations-all-uuid',
                            parent_page_id: null,
                            display_order: null
                        })
                        .select()
                        .single();

                    if (insertError) {
                        console.error(`❌ [FIXED] Failed to insert parent page ${parentName}:`, insertError);
                        throw new Error(`Failed to insert parent page ${parentName}: ${insertError.message}`);
                    }

                    console.log(`✅ [FIXED] Created parent page: "${parentName}" (ID: ${insertedParentPage.page_id})`);

                    addedPages.push({
                        ...insertedParentPage,
                        originalDescription: parentName,
                        parentPageName: null,
                        isSubPage: false,
                        isExisting: false
                    });
                    processedPages.set(parentName.toLowerCase(), insertedParentPage);

                    nextPrefix++;
                }
            }
        }

        // Third pass: create all pages from the input (including explicit parents and children)
        console.log(`🔄 [FIXED] Processing all page descriptions...`);
        for (const pageDesc of pageDescriptions) {
            // Handle parent > child format for sub-pages
            let parentPageName = null;
            let actualPageName = pageDesc;
            let isSubPage = false;
            
            if (pageDesc.includes(' > ')) {
                const parts = pageDesc.split(' > ');
                parentPageName = parts[0].trim();
                actualPageName = parts[1].trim();
                isSubPage = true;
            }

            console.log(`🔄 [FIXED] Processing: "${actualPageName}" (isSubPage: ${isSubPage}, parent: ${parentPageName || 'none'})`);

            // Skip if we already processed this page as a parent
            if (processedPages.has(actualPageName.toLowerCase()) && !isSubPage) {
                console.log(`⏭️ [FIXED] Skipping "${actualPageName}" - already processed as parent`);
                continue;
            }

            // Check if this page already exists in database
            const { data: existingPages, error: checkError } = await client
                .from('pages')
                .select('*')
                .eq('sector_id', sectorId)
                .eq('organization_id', organizationId || 'org-organizations-all-uuid')
                .eq('page_name', actualPageName);

            if (checkError) {
                console.warn(`⚠️ [FIXED] Error checking for existing page ${actualPageName}:`, checkError);
            }

            if (existingPages && existingPages.length > 0) {
                const existingPage = existingPages[0];
                console.log(`✅ [FIXED] Page '${actualPageName}' already exists (ID: ${existingPage.page_id})`);
                
                addedPages.push({
                    ...existingPage,
                    originalDescription: pageDesc,
                    parentPageName: parentPageName,
                    isSubPage: isSubPage,
                    isExisting: true
                });

                // Store parent-child relationships for later processing
                if (isSubPage && parentPageName) {
                    parentChildRelationships.push({
                        childPageId: existingPage.page_id,
                        childPageName: actualPageName,
                        parentPageName: parentPageName
                    });
                }
                continue;
            }

            if (nextPrefix > sector.page_number_prefix_end) {
                throw new Error(`Exceeded sector prefix range. Max is ${sector.page_number_prefix_end}.`);
            }

            const newPagePrefix = generateFiveDigitPrefix(nextPrefix);
            const slugifiedPageName = slugify(actualPageName);

            console.log(`🆕 [FIXED] Creating page: "${actualPageName}" with prefix ${newPagePrefix}`);

            // Insert the new page into the database
            const { data: insertedPage, error: insertError } = await client
                .from('pages')
                .insert({
                    page_prefix: newPagePrefix,
                    page_name: actualPageName,
                    page_slug: slugifiedPageName,
                    sector_id: sectorId,
                    organization_id: organizationId || 'org-organizations-all-uuid',
                    parent_page_id: null, // Will be updated later for sub-pages
                    display_order: isSubPage ? 1 : null
                })
                .select()
                .single();

            if (insertError) {
                console.error(`❌ [FIXED] Failed to insert page ${actualPageName}:`, insertError);
                throw new Error(`Failed to insert page ${actualPageName}: ${insertError.message}`);
            }

            console.log(`✅ [FIXED] Created page: "${actualPageName}" (ID: ${insertedPage.page_id})`);

            addedPages.push({
                ...insertedPage,
                originalDescription: pageDesc,
                parentPageName: parentPageName,
                isSubPage: isSubPage,
                isExisting: false
            });

            // Store parent-child relationships for later processing
            if (isSubPage && parentPageName) {
                parentChildRelationships.push({
                    childPageId: insertedPage.page_id,
                    childPageName: actualPageName,
                    parentPageName: parentPageName
                });
            }

            nextPrefix++;
        }

        // Fourth pass: establish parent-child relationships
        console.log(`🔗 [FIXED] Establishing parent-child relationships...`);
        console.log(`📊 [FIXED] Relationships to process:`, parentChildRelationships.length);
        
        for (const relationship of parentChildRelationships) {
            console.log(`🔗 [FIXED] Linking "${relationship.childPageName}" to parent "${relationship.parentPageName}"`);
            
            // Find the parent page in our processed pages
            const parentPage = addedPages.find(p => 
                p.page_name.toLowerCase() === relationship.parentPageName.toLowerCase() && 
                !p.isSubPage
            );

            if (parentPage) {
                console.log(`✅ [FIXED] Found parent page: "${parentPage.page_name}" (ID: ${parentPage.page_id})`);
                
                // Update the child page to reference the parent
                const { error: updateError } = await client
                    .from('pages')
                    .update({ parent_page_id: parentPage.page_id })
                    .eq('page_id', relationship.childPageId);

                if (updateError) {
                    console.error(`❌ [FIXED] Failed to update parent relationship:`, updateError);
                } else {
                    console.log(`✅ [FIXED] Successfully linked "${relationship.childPageName}" to parent "${parentPage.page_name}"`);
                }
            } else {
                console.error(`❌ [FIXED] Parent page '${relationship.parentPageName}' not found for child "${relationship.childPageName}"`);
                console.log(`📋 [FIXED] Available pages:`, addedPages.map(p => `"${p.page_name}" (isSubPage: ${p.isSubPage})`));
            }
        }

        // Automatically add Email Management and Document Control links (check for duplicates first)
        const emailDocControlPages = [
            {
                prefix: `E${generateFiveDigitPrefix(nextPrefix)}`,
                name: 'Email Management',
                slug: 'email-management'
            },
            {
                prefix: `D${generateFiveDigitPrefix(nextPrefix + 1)}`,
                name: 'Document Control', 
                slug: 'document-control'
            }
        ];

        for (const edPage of emailDocControlPages) {
            // Check if this Email/Document Control page already exists for this sector and organization
            const { data: existingEDPages, error: checkEDError } = await client
                .from('pages')
                .select('*')
                .eq('sector_id', sectorId)
                .eq('organization_id', organizationId || 'org-organizations-all-uuid')
                .eq('page_name', edPage.name);

            if (checkEDError) {
                console.warn(`⚠️ [FIXED] Error checking for existing ${edPage.name} page:`, checkEDError);
            }

            if (existingEDPages && existingEDPages.length > 0) {
                const existingEDPage = existingEDPages[0];
                console.log(`✅ [FIXED] ${edPage.name} page already exists in database, skipping creation`);
                addedPages.push({
                    page_prefix: existingEDPage.page_prefix,
                    page_name: existingEDPage.page_name,
                    page_slug: existingEDPage.page_slug,
                    originalDescription: edPage.name,
                    isExisting: true
                });
            } else {
                const { error: insertError } = await client
                    .from('pages')
                    .insert({
                        page_prefix: edPage.prefix,
                        page_name: edPage.name,
                        page_slug: edPage.slug,
                        sector_id: sectorId,
                        organization_id: organizationId || 'org-organizations-all-uuid',
                        parent_page_id: null,
                        display_order: 999
                    });

                if (!insertError) {
                    addedPages.push({
                        page_prefix: edPage.prefix,
                        page_name: edPage.name,
                        page_slug: edPage.slug,
                        originalDescription: edPage.name,
                        isExisting: false
                    });
                    console.log(`✅ [FIXED] Created new ${edPage.name} page (${edPage.prefix})`);
                } else {
                    console.warn(`⚠️ [FIXED] Failed to insert ${edPage.name} page:`, insertError);
                }
            }
        }

        console.log(`🎉 [FIXED] Successfully processed ${addedPages.length} pages`);
        console.log(`📊 [FIXED] Summary:`, {
            totalPages: addedPages.length,
            newPages: addedPages.filter(p => !p.isExisting).length,
            existingPages: addedPages.filter(p => p.isExisting).length,
            parentChildRelationships: parentChildRelationships.length
        });

        res.json({
            message: `Successfully added ${addedPages.length} pages to sector '${sector.sector_name}'.`,
            sector: sector,
            addedPages: addedPages.map(p => ({
                prefix: p.page_prefix,
                name: p.page_name,
                slug: p.page_slug,
                originalDescription: p.originalDescription,
                isSubPage: p.isSubPage,
                parentPageName: p.parentPageName,
                isExisting: p.isExisting
            })),
            summary: {
                totalPages: addedPages.length,
                newPages: addedPages.filter(p => !p.isExisting).length,
                existingPages: addedPages.filter(p => p.isExisting).length,
                parentChildRelationships: parentChildRelationships.length
            }
        });

    } catch (error) {
        console.error('❌ [FIXED] Error in /api/add-pages-to-sector:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
