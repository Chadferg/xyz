import fs from 'node:fs';
import path from 'node:path';

const CLIENT_DIR = './client/public';
const BACKUP_DIR = './backup_before_migration';

// Create backup of current structure
function createBackup() {
    if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
    }
    copyDirectory(CLIENT_DIR, path.join(BACKUP_DIR, 'client/public'));
}

// Copy directory recursively
function copyDirectory(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    
    const entries = fs.readdirSync(src, { withFileTypes: true });
    
    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        
        if (entry.isDirectory()) {
            copyDirectory(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

// Move page-specific files to their new locations
function movePageFiles() {
    const pagesDir = path.join(CLIENT_DIR, 'pages');
    const pages = fs.readdirSync(pagesDir);
    
    for (const page of pages) {
        const pageDir = path.join(pagesDir, page);
        if (!fs.statSync(pageDir).isDirectory()) continue;
        
        // Create css and js directories if they don't exist
        const cssDir = path.join(pageDir, 'css');
        const jsDir = path.join(pageDir, 'js');
        fs.mkdirSync(cssDir, { recursive: true });
        fs.mkdirSync(jsDir, { recursive: true });
        
        // Move all CSS files for this page
        const cssFiles = fs.readdirSync(path.join(CLIENT_DIR, 'css'))
            .filter(file => file.startsWith(page));
        for (const cssFile of cssFiles) {
            const srcPath = path.join(CLIENT_DIR, 'css', cssFile);
            const destPath = path.join(cssDir, cssFile);
            if (fs.existsSync(srcPath)) {
                fs.renameSync(srcPath, destPath);
            }
        }
        
        // Move all JS files for this page
        const jsFiles = fs.readdirSync(path.join(CLIENT_DIR, 'js'))
            .filter(file => file.startsWith(page));
        for (const jsFile of jsFiles) {
            const srcPath = path.join(CLIENT_DIR, 'js', jsFile);
            const destPath = path.join(jsDir, jsFile);
            if (fs.existsSync(srcPath)) {
                fs.renameSync(srcPath, destPath);
            }
        }
    }
}

// Update paths in HTML files
function updateHtmlPaths() {
    const pagesDir = path.join(CLIENT_DIR, 'pages');
    const pages = fs.readdirSync(pagesDir);
    
    for (const page of pages) {
        const pageDir = path.join(pagesDir, page);
        if (!fs.statSync(pageDir).isDirectory()) continue;
        
        const htmlFiles = fs.readdirSync(pageDir).filter(file => file.endsWith('.html'));
        
        for (const htmlFile of htmlFiles) {
            const htmlPath = path.join(pageDir, htmlFile);
            let content = fs.readFileSync(htmlPath, 'utf8');
            
            // Update paths that don't already use the new structure
            content = content.replace(
                new RegExp(`/css/${page}-[^"']*(?!")`, 'g'),
                match => `css/${path.basename(match)}`
            );
            
            content = content.replace(
                new RegExp(`/js/${page}-[^"']*(?!")`, 'g'),
                match => `js/${path.basename(match)}`
            );

            // Don't modify paths that:
            // 1. Already use the new structure (/pages/...)
            // 2. Point to common files (/css/0200-all-common/...)
            // 3. Point to library files (/css/lib/...)
            // 4. Are absolute URLs (https://...)
            
            fs.writeFileSync(htmlPath, content);
        }
    }
}

// Main migration function
async function migrate() {
    console.log('Creating backup...');
    createBackup();
    
    console.log('Moving page-specific files...');
    movePageFiles();
    
    console.log('Updating HTML paths...');
    updateHtmlPaths();
    
    console.log('Migration complete!');
}

migrate().catch(console.error);
