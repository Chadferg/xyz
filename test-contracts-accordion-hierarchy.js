const { createClient } = require("@supabase/supabase-js");
const dotenv = require("dotenv");
const fs = require("fs");
dotenv.config();

// Initialize Supabase client with error handling
let supabase;
try {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
    throw new Error("Missing Supabase configuration in .env file");
  }
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
} catch (error) {
  console.error("Failed to initialize Supabase client:", error.message);
  process.exit(1);
}

async function getContractsHierarchy() {
  console.log("Fetching Contracts section hierarchy...");

  // Get the Contracts section
  const { data: contractsSection, error: sectionError } = await supabase
    .from("pages")
    .select("*")
    .eq("page_prefix", "00400")
    .single();

  if (sectionError || !contractsSection) {
    throw new Error(sectionError?.message || "Contracts section not found");
  }

  // Get all child pages (both direct children and known contract prefixes)
  const { data: childPages, error: childrenError } = await supabase
    .from("pages")
    .select("*")
    .or(`parent_page_id.eq.${contractsSection.id},page_prefix.in.(00425,00435)`)
    .order("display_order", { ascending: true });

  if (childrenError) throw childrenError;

  // Get section pages mappings for all relevant sections
  const sectionIds = [contractsSection.id, ...childPages.map((p) => p.id)];
  const { data: sectionPages, error: mappingError } = await supabase
    .from("section_pages")
    .select("*")
    .in("section_id", sectionIds)
    .order("display_order", { ascending: true });

  if (mappingError) throw mappingError;

  // Build the complete hierarchy structure
  const hierarchy = {
    ...contractsSection,
    children: childPages
      .filter((p) => p.parent_page_id === contractsSection.id)
      .sort((a, b) => a.display_order - b.display_order)
      .map((subSection) => ({
        ...subSection,
        links: sectionPages
          .filter((sp) => sp.section_id === subSection.id)
          .map((link) => ({
            ...link,
            url: `/contracts/${subSection.page_prefix}/${link.page_slug}`,
          })),
      })),
    links: sectionPages
      .filter((sp) => sp.section_id === contractsSection.id)
      .map((link) => ({
        ...link,
        url: `/contracts/${link.page_slug}`,
      })),
  };

  return hierarchy;
}

function formatAsMarkdown(hierarchy) {
  let md = `# Contracts Accordion Hierarchy\n\n`;
  md += `> Generated at: ${new Date().toISOString()}\n\n`;

  // Main section header with metadata
  md += `## ${hierarchy.page_name} (${hierarchy.page_prefix})\n`;
  md += `- **ID:** ${hierarchy.id}\n`;
  md += `- **Description:** ${
    hierarchy.page_description || "No description"
  }\n\n`;

  // Top-level links section
  if (hierarchy.links?.length > 0) {
    md += `### Top-Level Links\n`;
    hierarchy.links.forEach((link) => {
      md += `- [${link.page_name}](${link.url}) \n`;
      md += `  - Display Order: ${link.display_order}\n`;
      md += `  - Section ID: ${link.section_id}\n`;
    });
    md += `\n`;
  } else {
    md += `> No top-level links found\n\n`;
  }

  // Subsections with their links
  if (hierarchy.children?.length > 0) {
    md += `### Subsections\n`;
    hierarchy.children.forEach((subSection) => {
      md += `#### ${subSection.page_name} (${subSection.page_prefix})\n`;
      md += `- **ID:** ${subSection.id}\n`;
      md += `- **Parent ID:** ${subSection.parent_page_id}\n\n`;

      if (subSection.links?.length > 0) {
        md += `##### Links\n`;
        subSection.links.forEach((link) => {
          md += `- [${link.page_name}](${link.url}) \n`;
          md += `  - Display Order: ${link.display_order}\n`;
          md += `  - Section ID: ${link.section_id}\n`;
        });
      } else {
        md += `> No links found for this subsection\n`;
      }
      md += `\n`;
    });
  } else {
    md += `> No subsections found\n\n`;
  }

  return md;
}

async function saveToFile(content, filename = "contracts-hierarchy.md") {
  try {
    fs.writeFileSync(filename, content);
    console.log(`Successfully saved hierarchy to ${filename}`);
  } catch (error) {
    console.error("Error saving file:", error.message);
  }
}

async function main() {
  try {
    console.log("Building Contracts accordion hierarchy...");
    const hierarchy = await getContractsHierarchy();
    const md = formatAsMarkdown(hierarchy);

    // Output to console and save to file
    console.log(md);
    await saveToFile(md);

    console.log("Done!");
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

main();
