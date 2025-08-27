/**
 * @fileoverview Section Creator Module
 * Handles creation of new sections including folder structure and files
 */

import { log } from '../other/00200-all-common.js';
import { sectionMappings } from './00200-ui-display-mappings.js';
import { getModulePath } from '../utils/00200-file-paths.js';

/**
 * Generate section number based on alphabetical position
 * @param {string} title - Section title
 * @returns {string} Section number
 */
function generateSectionNumber(title) {
    console.log('🔄 [SectionCreator] Generating section number for:', title);
    
    // Get all section titles in order
    const sections = Object.entries(sectionMappings).map(([id, section]) => ({
        title: section.title,
        id: id
    }));
    sections.push({ title: title, id: null });
    sections.sort((a, b) => a.title.localeCompare(b.title));

    console.log('📊 [SectionCreator] Sorted sections:', sections);

    // Find position of new section
    const index = sections.findIndex(section => section.title === title);
    if (index === -1) {
        console.error('❌ [SectionCreator] Section title not found after sorting');
        throw new Error('Section title not found after sorting');
    }

    // Get surrounding section numbers
    const prevSection = index > 0 ? sections[index - 1] : null;
    const nextSection = index < sections.length - 1 ? sections[index + 1] : null;

    console.log('🔍 [SectionCreator] Surrounding sections:', { prevSection, nextSection });

    // Extract numbers from surrounding sections
    const prevNum = prevSection ? Number.parseInt(prevSection.id.match(/\d+/)[0], 10) : 0;
    const nextNum = nextSection ? Number.parseInt(nextSection.id.match(/\d+/)[0], 10) : 9999;

    // Generate number between prev and next
    const newNum = Math.floor((prevNum + nextNum) / 2);
    const sectionNumber = newNum.toString().padStart(4, '0');

    console.log('✨ [SectionCreator] Generated section number:', sectionNumber);
    return sectionNumber;
}

/**
 * Create folder structure using server API
 * @param {string} sectionNumber - Section number (e.g., '0825')
 * @param {string} sectionName - Section name in lowercase (e.g., 'developer')
 * @returns {Promise<Object>} Object containing created paths
 */
async function createFolderStructure(sectionNumber, sectionName) {
    console.log('🔄 [SectionCreator] Creating folder structure:', { sectionNumber, sectionName });
    
    const paths = {
        pages: `client/public/pages/${sectionNumber}-${sectionName}`,
        partials: `client/public/pages/${sectionNumber}-${sectionName}/partials`,
        js: `client/public/js/pages/${sectionNumber}-${sectionName}`,
        common: `client/public/js/pages/${sectionNumber}-${sectionName}/${sectionNumber}-common`,
        core: `client/public/js/pages/${sectionNumber}-${sectionName}/${sectionNumber}-common/${sectionNumber}-core`,
        handlers: `client/public/js/pages/${sectionNumber}-${sectionName}/${sectionNumber}-common/${sectionNumber}-handlers`,
        modals: `client/public/js/pages/${sectionNumber}-${sectionName}/${sectionNumber}-common/${sectionNumber}-modals`
    };

    console.log('📁 [SectionCreator] Folder paths:', paths);

    // Create directories using server API
    const response = await fetch('/api/create-directories', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ paths: Object.values(paths) }),
    });

    if (!response.ok) {
        console.error('❌ [SectionCreator] Failed to create directories:', response.statusText);
        throw new Error(`Failed to create directories: ${response.statusText}`);
    }

    console.log('✅ [SectionCreator] Folders created successfully');
    return paths;
}

/**
 * Create necessary files using server API
 * @param {string} sectionNumber - Section number
 * @param {string} sectionName - Section name
 * @param {Object} paths - Folder paths
 */
async function createFiles(sectionNumber, sectionName, paths) {
    console.log('🔄 [SectionCreator] Creating files:', { sectionNumber, sectionName });
    
    // Get template files from server
    const [safetyHtml, safetyMain] = await Promise.all([
        fetch('/api/get-template/2700-safety.html').then(res => res.text()),
        fetch('/api/get-template/2700-safety-main.js').then(res => res.text())
    ]);

    console.log('📄 [SectionCreator] Templates loaded');

    // Replace section numbers and names
    const newHtml = safetyHtml
        .replace(/2700/g, sectionNumber)
        .replace(/safety/g, sectionName)
        .replace(/Safety/g, sectionName.charAt(0).toUpperCase() + sectionName.slice(1));

    const newMain = safetyMain
        .replace(/2700/g, sectionNumber)
        .replace(/safety/g, sectionName)
        .replace(/Safety/g, sectionName.charAt(0).toUpperCase() + sectionName.slice(1));

    // Write files using server API
    const response = await fetch('/api/create-files', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            files: [
                {
                    path: `${paths.pages}/${sectionNumber}-${sectionName}.html`,
                    content: newHtml
                },
                {
                    path: `${paths.core}/${sectionNumber}-${sectionName}-main.js`,
                    content: newMain
                }
            ]
        }),
    });

    if (!response.ok) {
        console.error('❌ [SectionCreator] Failed to create files:', response.statusText);
        throw new Error(`Failed to create files: ${response.statusText}`);
    }

    console.log('✅ [SectionCreator] Files created successfully');
}

/**
 * Update section mappings with new section
 * @param {string} sectionNumber - Section number
 * @param {string} title - Section title
 * @param {number} optionId - Option ID
 * @returns {void}
 */
function updateSectionMappings(sectionNumber, title, optionId) {
    console.log('🔄 [SectionCreator] Updating section mappings:', { sectionNumber, title, optionId });
    
    const buttonId = `accordion-button-${sectionNumber}`;
    const sectionName = title.toLowerCase();
    
    // The dynamic paths system (addDynamicPath) is no longer directly available or needed here.
    // Path resolution is handled by Webpack aliases and the getModulePath function.
    const mainPath = `pages/${sectionNumber}-${sectionName}/${sectionNumber}-${sectionName}.html`;
    const pathKey = sectionName.replace(/[^a-zA-Z0-9]/g, ''); // Create a clean key from the section name
    
    // Add new section to mappings using the path from getModulePath
    sectionMappings[buttonId] = {
        title: title,
        optionId: optionId,
        links: [
            getModulePath(mainPath),
            getModulePath('pages/00200-all-documents/00200-all-documents.html'),
            getModulePath('pages/00200-all-team-chat/00200-all-team-chat.html')
        ]
    };

    console.log('✅ [SectionCreator] Section mappings updated:', buttonId);
}

/**
 * Create a new section
 * @param {string} title - Section title
 * @returns {Promise<Object>} Created section details
 */
export async function createSection(title) {
    console.log('🚀 [SectionCreator] Creating new section:', title);
    
    try {
        // Generate section number based on alphabetical position
        const sectionNumber = generateSectionNumber(title);
        const sectionName = title.toLowerCase();

        // Create folder structure
        const paths = await createFolderStructure(sectionNumber, sectionName);

        // Create necessary files
        await createFiles(sectionNumber, sectionName, paths);

        // Generate a new option ID (use timestamp for uniqueness)
        const optionId = Math.floor(Date.now() / 1000);

        // Update section mappings
        updateSectionMappings(sectionNumber, title, optionId);

        // Return section details
        const result = {
            id: `accordion-button-${sectionNumber}`,
            title: title,
            sectionNumber: sectionNumber,
            paths: paths
        };

        console.log('✅ [SectionCreator] Section created successfully:', result);
        return result;

    } catch (error) {
        console.error('❌ [SectionCreator] Error creating section:', error);
        throw error;
    }
}

// Export individual functions for testing
export const __test__ = {
    generateSectionNumber,
    createFolderStructure,
    createFiles,
    updateSectionMappings
};
