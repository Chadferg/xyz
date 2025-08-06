#!/usr/bin/env node

/**
 * Script to analyze the current page structure and map relationships
 * between HTML, CSS, and JS files to assist in migration to modular structure
 */

import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { readdir, readFile, writeFile } = fs;

const CLIENT_DIR = path.join(__dirname, 'client/public');
const PAGES_DIR = path.join(CLIENT_DIR, 'pages');
const CSS_DIR = path.join(CLIENT_DIR, 'css');
const JS_DIR = path.join(CLIENT_DIR, 'js');

// Store file relationships
const pageMap = new Map();

async function findCssReferences(htmlContent, pageName) {
    const cssLinks = htmlContent.match(/href="[^"]*\.css"/g) || [];
    return cssLinks
        .map(link => link.match(/href="([^"]*)"/)[1])
        .filter(href => !href.includes('0200-all-common') && !href.includes('lib/'))
        .map(href => href.replace(/^\/css\//, '').replace(/^\.\.\/\.\.\/css\//, ''));
}

async function findJsReferences(htmlContent, pageName) {
    const jsScripts = htmlContent.match(/src="[^"]*\.js"/g) || [];
    return jsScripts
        .map(script => script.match(/src="([^"]*)"/)[1])
        .filter(src => !src.includes('0200-all-common') && !src.includes('lib/'))
        .map(src => src.replace(/^\/js\//, '').replace(/^\.\.\/\.\.\/js\//, ''));
}

async function analyzePage(pageDir) {
    const files = await readdir(pageDir);
    const htmlFiles = files.filter(f => f.endsWith('.html'));

    for (const htmlFile of htmlFiles) {
        const pageName = path.basename(pageDir);
        const htmlPath = path.join(pageDir, htmlFile);
        const htmlContent = await readFile(htmlPath, 'utf8');

        const cssFiles = await findCssReferences(htmlContent, pageName);
        const jsFiles = await findJsReferences(htmlContent, pageName);

        pageMap.set(pageName, {
            html: htmlFile,
            css: cssFiles,
            js: jsFiles,
            htmlPath: htmlPath.replace(`${__dirname}/`, '')
        });
    }
}

async function analyzeStructure() {
    try {
        const pageDirs = await readdir(PAGES_DIR);
        
        for (const pageDir of pageDirs) {
            const fullPageDir = path.join(PAGES_DIR, pageDir);
            const stats = await fs.stat(fullPageDir);
            
            if (stats.isDirectory()) {
                await analyzePage(fullPageDir);
            }
        }

        // Generate report
        const report = {
            totalPages: pageMap.size,
            pages: Object.fromEntries(pageMap),
            migrationSteps: []
        };

        // Add migration steps for each page
        for (const [pageName, pageInfo] of pageMap) {
            const steps = [
                `1. Create css/ and js/ directories in ${pageName}`,
                `2. Move CSS files:${pageInfo.css.map(f => `\n   - ${f}`).join('')}`,
                `3. Move JS files:${pageInfo.js.map(f => `\n   - ${f}`).join('')}`,
                `4. Update paths in ${pageInfo.htmlPath}`
            ];
            report.migrationSteps.push({ page: pageName, steps });
        }

        // Write report to file
        await writeFile(
            'migration_report.json',
            JSON.stringify(report, null, 2)
        );

        console.log('Analysis complete. See migration_report.json for details.');

    } catch (error) {
        console.error('Error analyzing structure:', error);
    }
}

analyzeStructure().catch(console.error);
