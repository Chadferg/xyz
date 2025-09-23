// scripts/generateAccordionConfig.js
// This script parses a text representation of an accordion structure
// and generates a JSON configuration suitable for sectionMappings.

import fs from 'fs/promises';
import path from 'path';

// Define sector ranges (should ideally come from a central config or DB)
const SECTOR_RANGES = {
    construction: { start: 0, end: 9999 },
    engineering: { start: 10000, end: 19999 },
    legal: { start: 20000, end: 29999 },
};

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

// Function to parse the text and generate accordion configuration
async function generateAccordionConfig(inputText, sectorId) {
    if (!SECTOR_RANGES[sectorId]) {
        throw new Error(`Sector ID "${sectorId}" not defined in SECTOR_RANGES.`);
    }

    const lines = inputText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    const config = {};
    let currentMainSection = null;
    let optionIdCounter = SECTOR_RANGES[sectorId].start; // Start option IDs from sector's range start

    // Keep track of generated optionIds to ensure uniqueness
    const usedOptionIds = new Set();

    // Function to get a unique option ID
    const getUniqueOptionId = () => {
        let newId = optionIdCounter;
        while (usedOptionIds.has(newId)) {
            newId++;
        }
        usedOptionIds.add(newId);
        optionIdCounter = newId + 1; // Increment for next use
        return newId;
    };

    for (const line of lines) {
        if (line.startsWith('•')) {
            // Main section
            const title = line.substring(1).trim();
            const slug = slugify(title);
            const optionId = getUniqueOptionId();
            const buttonId = `accordion-button-${formatPageNumber(optionId)}`; // Use optionId for buttonId prefix

            currentMainSection = {
                title: title,
                optionId: optionId,
                links: [`/home/information-technology/${formatPageNumber(optionId)}-${slug}`], // Primary page link
                subsections: {},
                sector: sectorId,
            };
            config[buttonId] = currentMainSection;
        } else if (line.startsWith('◦') && currentMainSection) {
            // Subsection
            const title = line.substring(1).trim();
            const slug = slugify(title);
            const optionId = getUniqueOptionId();
            const subButtonId = `accordion-button-${formatPageNumber(optionId)}`; // Use optionId for sub-buttonId prefix

            currentMainSection.subsections[subButtonId] = {
                title: title,
                optionId: optionId,
                links: [`/home/information-technology/${formatPageNumber(optionId)}-${slug}`], // Primary page link for subsection
                subsections: {}, // Sub-subsections not supported by current parser
                sector: sectorId,
            };
        } else {
            console.warn(`Skipping unparseable line: "${line}"`);
        }
    }

    // Sort main sections alphabetically by title
    const sortedConfig = {};
    Object.keys(config).sort((a, b) => config[a].title.localeCompare(config[b].title)).forEach(key => {
        sortedConfig[key] = config[key];
        // Sort subsections if they exist
        if (sortedConfig[key].subsections) {
            const sortedSubsections = {};
            Object.keys(sortedConfig[key].subsections).sort((a, b) => sortedConfig[key].subsections[a].title.localeCompare(sortedConfig[key].subsections[b].title)).forEach(subKey => {
                sortedSubsections[subKey] = sortedConfig[key].subsections[subKey];
            });
            sortedConfig[key].subsections = sortedSubsections;
        }
    });

    return sortedConfig;
}

// Example Usage (for testing the script directly)
// To run: node scripts/generateAccordionConfig.js <sectorId> <inputFilePath> <outputFilePath>
if (process.argv[2] && process.argv[3] && process.argv[4]) {
    const sectorId = process.argv[2];
    const inputFilePath = process.argv[3];
    const outputFilePath = process.argv[4];

    (async () => {
        try {
            const inputText = await fs.readFile(inputFilePath, 'utf8');
            const generatedConfig = await generateAccordionConfig(inputText, sectorId);
            
            // Prepend the sectors definition from sectionMappings
            const finalOutput = {
                sectors: {
                    construction: { id: 'construction', title: 'Construction', rangeStart: 0, rangeEnd: 9999 },
                    engineering: { id: 'engineering', title: 'Engineering', rangeStart: 10000, rangeEnd: 19999 },
                    legal: { id: 'legal', title: 'Legal', rangeStart: 20000, rangeEnd: 29999 },
                },
                ...generatedConfig
            };

            await fs.writeFile(outputFilePath, JSON.stringify(finalOutput, null, 2), 'utf8');
            console.log(`Successfully generated accordion configuration for sector "${sectorId}" to ${outputFilePath}`);
        } catch (error) {
            console.error('Error generating accordion configuration:', error);
            process.exit(1);
        }
    })();
} else {
    console.log("Usage: node scripts/generateAccordionConfig.js <sectorId> <inputFilePath> <outputFilePath>");
    console.log("Example: node scripts/generateAccordionConfig.js legal ./path/to/legal_accordion.txt ./path/to/legal_accordion_config.json");
}

export { generateAccordionConfig };
