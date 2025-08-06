import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

// Initialize Supabase client with error handling
let supabase;
try {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
    throw new Error('Missing Supabase configuration in .env file');
  }
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
} catch (error) {
  console.error('Failed to initialize Supabase client:', error.message);
  process.exit(1);
}

async function getContractsHierarchy() {
  console.log('Building complete Contracts accordion hierarchy...');
  
  // Get the Contracts section (00400)
  const { data: contractsSection, error: sectionError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00400')
    .single();

  if (sectionError || !contractsSection) {
    throw new Error(sectionError?.message || 'Contracts section not found');
  }

  // Get all child pages (sub-sections) of Contracts
  const { data: childPages, error: childrenError } = await supabase
    .from('pages')
    .select('*')
    .or(`parent_page_id.eq.${contractsSection.page_id},page_prefix.in.(00425,00435)`)
    .order('display_order', { ascending: true });

  if (childrenError) throw childrenError;

  // Get all pages for contracts sections
  const { data: allPages, error: pagesError } = await supabase
    .from('pages')
    .select('*')
    .in('page_prefix', ['00400', '00425', '00435', '00200', '03010'])
    .order('display_order', { ascending: true });

  if (pagesError) throw pagesError;

  // Get special pages (All Documents and Email Management)
  const { data: specialPages, error: specialError } = await supabase
    .from('pages')
    .select('*')
    .in('page_prefix', ['00200', '03010'])
    .order('display_order', { ascending: true });

  if (specialError) throw specialError;

  // Build the complete hierarchy
  const hierarchy = {
    ...contractsSection,
    children: childPages
      .filter(p => p.parent_page_id === contractsSection.page_id)
      .sort((a, b) => a.display_order - b.display_order)
      .map(subSection => ({
        ...subSection,
        links: [
          // Add the subsection itself as primary link
          {
            ...subSection,
            url: `/contracts/${subSection.page_prefix}/${subSection.page_slug}`
          },
          // Add All Documents link
          ...specialPages.filter(p => p.page_prefix === '00200').map(p => ({
            ...p,
            url: `/${p.page_prefix}/${p.page_slug}`,
            special: 'All Documents'
          })),
          // Add Email Management link
          ...specialPages.filter(p => p.page_prefix === '03010').map(p => ({
            ...p,
            url: `/${p.page_prefix}/${p.page_slug}`,
            special: 'Email Management'
          }))
        ]
      })),
    links: [
      // Add the main contracts page
      {
        ...contractsSection,
        url: `/contracts/${contractsSection.page_slug}`
      },
      // Add All Documents link
      ...specialPages.filter(p => p.page_prefix === '00200').map(p => ({
        ...p,
        url: `/${p.page_prefix}/${p.page_slug}`,
        special: 'All Documents'
      })),
      // Add Email Management link
      ...specialPages.filter(p => p.page_prefix === '03010').map(p => ({
        ...p,
        url: `/${p.page_prefix}/${p.page_slug}`,
        special: 'Email Management'
      }))
    ]
  };

  return hierarchy;
}

function formatAsMarkdown(hierarchy) {
  let md = `# Contracts Accordion Hierarchy - Complete\n\n`;
  md += `> Generated at: ${new Date().toISOString()}\n\n`;
  
  // Main section header
  md += `## ${hierarchy.page_name} (${hierarchy.page_prefix})\n`;
  md += `- **Page ID:** ${hierarchy.page_id}\n`;
  md += `- **Description:** ${hierarchy.page_description || 'No description'}\n\n`;

  // Top-level links
  if (hierarchy.links?.length > 0) {
    md += `### Top-Level Links\n`;
    hierarchy.links.forEach(link => {
      if (link.special) {
        md += `- [${link.page_name}](${link.url}) - **${link.special}**\n`;
      } else {
        md += `- [${link.page_name}](${link.url})\n`;
      }
    });
    md += `\n`;
  }

  // Subsections
  if (hierarchy.children?.length > 0) {
    md += `### Subsections\n`;
    hierarchy.children.forEach(subSection => {
      md += `#### ${subSection.page_name} (${subSection.page_prefix})\n`;
      md += `- **Page ID:** ${subSection.page_id}\n`;
      md += `- **Parent Page ID:** ${subSection.parent_page_id}\n\n`;

      if (subSection.links?.length > 0) {
        md += `##### Links\n`;
        subSection.links.forEach(link => {
          if (link.special) {
            md += `- [${link.page_name}](${link.url}) - **${link.special}**\n`;
          } else {
            md += `- [${link.page_name}](${link.url})\n`;
          }
        });
      }
      md += `\n`;
    });
  }

  return md;
}

async function saveToFile(content, filename = 'contracts-hierarchy-complete.md') {
  try {
    fs.writeFileSync(filename, content);
    console.log(`Successfully saved hierarchy to ${filename}`);
  } catch (error) {
    console.error('Error saving file:', error.message);
  }
}

async function main() {
  try {
    console.log('Building complete Contracts accordion hierarchy...');
    const hierarchy = await getContractsHierarchy();
    const md = formatAsMarkdown(hierarchy);
    
    console.log(md);
    await saveToFile(md);
    
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();

export {
  getContractsHierarchy,
  formatAsMarkdown
};
