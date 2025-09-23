#!/usr/bin/env node
/**
 * ES Module Import Validation Script
 * Validates import paths and export consistency
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ERROR_LOG = [];
const ROOT_DIR = path.resolve(__dirname, '..');

// Standard import patterns
const IMPORT_PATTERNS = {
    serverside: {
        controller: /^\.\.\/controllers\//,
        service: /^\.\.\/\.\.\/services\//,
        route: /^\.\.\/src\/routes\//,
        middleware: /^\.\.\/middleware\//
    }
};

function logError(file, message) {
    console.log(`❌ ${file}: ${message}`);
    ERROR_LOG.push({ file, message });
}

function validateImportSyntax(content, filePath) {
    const lines = content.split('\n');
    const relativeDir = path.relative(ROOT_DIR, filePath);

    lines.forEach((line, index) => {
        // Check ES module imports
        if (line.includes('import ') && line.includes("from '")) {
            const importMatch = line.match(/import .* from ['"]([^'"]+)['"]/);
            if (importMatch) {
                const importPath = importMatch[1];

                // Validate relative imports
                if (importPath.startsWith('./') || importPath.startsWith('../')) {
                    // Server-side checks
                    if (relativeDir.includes('server/')) {
                        // Controllers should be one level up
                        if (line.includes('controller') && relativeDir.includes('/src/')) {
                            if (!importPath.match(IMPORT_PATTERNS.serverside.controller)) {
                                logError(relativeDir, `Controller import should match: ${IMPORT_PATTERNS.serverside.controller.source}`);
                            }
                        }

                        // Routes should be ./src/routes/ or ../src/routes/
                        if (line.includes('Router') || importPath.includes('/routes/')) {
                            if (!importPath.includes('/src/routes/')) {
                                logError(relativeDir, `Route imports should include '/src/routes/' segment`);
                            }
                        }
                    }
                }
            }
        }
    });
}

function validateExportConsistency(content, filePath) {
    const relativeDir = path.relative(ROOT_DIR, filePath);
    const hasDefaultExport = content.includes('export default ');
    const hasNamedExports = content.match(/export \{[^}]*\}/g) !== null;

    // Validate router exports (common pattern)
    if (relativeDir.includes('/routes/')) {
        if (!hasDefaultExport && !hasNamedExports) {
            logError(relativeDir, 'Router files should export their router instance');
        }
    }
}

function scanDirectory(dirPath) {
    const items = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const item of items) {
        const fullPath = path.join(dirPath, item.name);

        if (item.isDirectory() && item.name !== 'node_modules' && item.name !== '.git') {
            scanDirectory(fullPath);
        } else if (item.isFile() && item.name.endsWith('.js') && !item.name.includes('.test.')) {
            try {
                const content = fs.readFileSync(fullPath, 'utf8');
                validateImportSyntax(content, fullPath);
                validateExportConsistency(content, fullPath);
            } catch (error) {
                logError(path.relative(ROOT_DIR, fullPath), `Error reading file: ${error.message}`);
            }
        }
    }
}

function runValidation() {
    console.log('🔍 Validating ES Module Imports...');

    try {
        scanDirectory(path.join(ROOT_DIR, 'server'));

        if (ERROR_LOG.length > 0) {
            console.log(`\n🚫 Found ${ERROR_LOG.length} import/export issues!`);
            ERROR_LOG.forEach(error => console.log(`  ${error.file}: ${error.message}`));
            console.log('\nFix import paths and export consistency before committing.');
            process.exit(1);
        } else {
            console.log('✅ All import paths and exports are valid!');
        }
    } catch (error) {
        console.error('Validation script error:', error.message);
        process.exit(1);
    }
}

runValidation();
