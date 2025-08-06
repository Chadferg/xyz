import { promises as fs } from 'node:fs';
import { join } from 'node:path';

async function splitTranslations() {
  const languages = ['en', 'ar', 'es', 'fr', 'pt', 'de', 'sw', 'zu', 'xh'];
  const baseDir = join('client', 'public', 'locales');

  try {
    // Process each language
    for (const lang of languages) {
      console.log(`Processing ${lang} translations...`);
      
      // Read the accordion.json file
      const accordionPath = join(baseDir, lang, 'accordion.json');
      const content = await fs.readFile(accordionPath, 'utf8');
      const translations = JSON.parse(content);

      // Create sections directory if it doesn't exist
      const sectionsDir = join(baseDir, lang, 'sections');
      await fs.mkdir(sectionsDir, { recursive: true });

      // Group translations by section
      const sections = {};
      
      // Process each translation key
      for (const [key, value] of Object.entries(translations)) {
        const parts = key.split('.');
        if (parts[0] === 'sections') {
          const sectionId = parts[1];
          if (!sections[sectionId]) {
            sections[sectionId] = {};
          }
          
          // Reconstruct the key without the section prefix
          const newKey = parts.slice(1).join('.');
          sections[sectionId][newKey] = value;
        }
      }

      // Write section files
      for (const [sectionId, sectionTranslations] of Object.entries(sections)) {
        const sectionPath = join(sectionsDir, `accordion_${sectionId}.json`);
        await fs.writeFile(
          sectionPath,
          JSON.stringify(sectionTranslations, null, 2),
          'utf8'
        );
        console.log(`Created ${sectionPath}`);
      }

      // Create a minimal accordion.json with just the essential translations
      const essentialTranslations = {};
      for (const [key, value] of Object.entries(translations)) {
        if (!key.startsWith('sections.')) {
          essentialTranslations[key] = value;
        }
      }
      
      await fs.writeFile(
        accordionPath,
        JSON.stringify(essentialTranslations, null, 2),
        'utf8'
      );
      console.log(`Updated ${accordionPath} with essential translations`);
    }

    console.log('Translation split complete!');
  } catch (error) {
    console.error('Error splitting translations:', error);
    process.exit(1);
  }
}

splitTranslations();
