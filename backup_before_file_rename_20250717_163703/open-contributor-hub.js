#!/usr/bin/env node
/**
 * 🎯 Contributor Hub Quick Opener
 * Opens the contributor hub page in VS Code
 */

const { exec } = require('child_process');
const path = require('path');

const hubPath = path.join(__dirname, 'client', 'src', 'pages', '00000-contributor-hub', '00000-contributor-hub-page.js');

console.log('🎯 Opening Contributor Hub...');
console.log(`📍 File: ${hubPath}`);

exec(`code "${hubPath}"`, (error, stdout, stderr) => {
    if (error) {
        console.error('❌ Error opening file:', error);
        console.log('💡 Try opening VS Code manually and using:');
        console.log('   Ctrl+P → client/src/pages/00000-contributor-hub/00000-contributor-hub-page.js');
        return;
    }
    console.log('✅ Contributor Hub opened successfully!');
});
