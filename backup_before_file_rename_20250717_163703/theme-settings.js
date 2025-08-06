import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';

const router = express.Router();
const IMG_DIR = path.join(process.cwd(), '..', 'client', 'public', 'img');

// List theme folders and sub-folders
router.get('/list-theme-folders', async (req, res) => {
    try {
        console.log('🔄 [Theme API] Request received for list-theme-folders');
        console.log('📍 [Theme API] Request origin:', req.get('origin'));
        console.log('📍 [Theme API] Request headers:', req.headers);
        console.log('📍 [Theme API] Current working directory:', process.cwd());
        console.log('📍 [Theme API] IMG_DIR path:', IMG_DIR);

        // Check if IMG_DIR exists
        try {
            await fs.access(IMG_DIR);
            console.log('✅ [Theme API] IMG_DIR exists and is accessible');
        } catch (error) {
            console.error('❌ [Theme API] Error accessing IMG_DIR:', error);
            throw new Error(`IMG_DIR not accessible: ${error.message}`);
        }

        console.log('🔄 [Theme API] Reading directory contents...');
        const entries = await fs.readdir(IMG_DIR, { withFileTypes: true });
        
        console.log('📋 [Theme API] Found entries:', entries.map(e => e.name));

        const folders = [];
        
        // Add main folders first
        for (const entry of entries) {
            if (entry.isDirectory()) {
                const folderName = entry.name;
                
                // Skip excluded folders and hidden files
                if (['Chatbot', 'Icons'].includes(folderName) || folderName.startsWith('.')) {
                    console.log('🚫 [Theme API] Skipping excluded folder:', folderName);
                    continue;
                }

                // Verify folder is accessible
                try {
                    await fs.access(path.join(IMG_DIR, folderName));
                    console.log('✅ [Theme API] Folder accessible:', folderName);
                } catch (error) {
                    console.error('❌ [Theme API] Error accessing folder:', folderName, error);
                    continue;
                }

                console.log('✅ [Theme API] Adding folder:', folderName);
                folders.push({
                    name: folderName,
                    path: folderName,
                    isSubFolder: false
                });
            }
        }

        // Sort folders with Default first
        folders.sort((a, b) => {
            if (a.name === 'Default') return -1;
            if (b.name === 'Default') return 1;
            return a.name.localeCompare(b.name);
        });

        console.log('✅ [Theme API] Returning folders:', folders);
        res.json(folders);
    } catch (error) {
        console.error('❌ [Theme API] Error listing theme folders:', error);
        console.error('❌ [Theme API] Error stack:', error.stack);
        res.status(500).json({ 
            error: 'Failed to list theme folders',
            details: error.message,
            path: IMG_DIR
        });
    }
});

// Apply theme
router.post('/apply-theme', async (req, res) => {
    try {
        console.log('🔄 [Theme API] Apply theme request received');
        console.log('📍 [Theme API] Request body:', req.body);
        console.log('📍 [Theme API] Request headers:', req.headers);
        
        const { theme } = req.body;
        if (!theme) {
            console.log('❌ [Theme API] No theme name provided');
            return res.status(400).json({ error: 'Theme name is required' });
        }

        console.log('🔍 [Theme API] Checking theme:', theme);
        const themeDir = path.join(IMG_DIR, theme);
        
        // Verify theme directory exists
        try {
            await fs.access(themeDir);
            console.log('✅ [Theme API] Theme directory found:', themeDir);
        } catch (error) {
            console.log('❌ [Theme API] Theme directory not found:', themeDir);
            console.log('❌ [Theme API] Error:', error);
            return res.status(404).json({ 
                error: 'Theme not found',
                details: error.message,
                path: themeDir
            });
        }
        
        console.log('✅ [Theme API] Theme applied successfully');
        res.json({ message: 'Theme applied successfully' });
    } catch (error) {
        console.error('❌ [Theme API] Error applying theme:', error);
        console.error('❌ [Theme API] Error stack:', error.stack);
        res.status(500).json({ 
            error: 'Failed to apply theme',
            details: error.message
        });
    }
});

export default router;
