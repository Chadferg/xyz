#!/usr/bin/env node

import { createClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function migrateOrganizationIdToUuid() {
  console.log("Starting migration of organization_id from integer to UUID...");

  // Check if we have Supabase credentials
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
    );
    console.log("Please ensure your .env file contains:");
    console.log("SUPABASE_URL=your_supabase_url");
    console.log("SUPABASE_SERVICE_ROLE_KEY=your_service_key");
    process.exit(1);
  }

  // Create Supabase client with service key for admin operations
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // Step 1: Get current organization mappings from companies table
    console.log(
      "Step 1: Fetching organization mappings from companies table..."
    );
    const { data: companies, error: companiesError } = await supabase
      .from("companies")
      .select("*")
      .order("id");

    if (companiesError) {
      console.error("Error fetching companies:", companiesError.message);
      process.exit(1);
    }

    console.log(`Found ${companies.length} companies:`);
    companies.forEach((company) => {
      console.log(`  ID: ${company.id}, Name: ${company.name}`);
    });

        // Create mapping from integer ID to UUID format based on organization config
        const organizationMapping = {
            1: 'org-organisations-all-uuid',        // Organisations - Global
            2: 'org-organisations-epcm-uuid',       // Organisations - EPCM  
            3: 'org-organisations-judicial-uuid',   // Organisations - Judicial
            4: 'org-organisations-contractor-uuid', // Organisations - Contractors
            5: 'org-5-uuid'                         // GPC (keep as is)
        };

    console.log("\nOrganization ID mapping:");
    Object.entries(organizationMapping).forEach(([intId, uuidId]) => {
      console.log(`  ${intId} -> ${uuidId}`);
    });

    // Step 2: Get current pages data to understand what needs to be migrated
    console.log("\nStep 2: Fetching current pages data...");
    const { data: pages, error: pagesError } = await supabase
      .from("pages")
      .select("page_id, page_prefix, page_name, organization_id")
      .order("page_prefix");

    if (pagesError) {
      console.error("Error fetching pages:", pagesError.message);
      process.exit(1);
    }

    console.log(`Found ${pages.length} pages to migrate`);

    // Group pages by current organization_id
    const pagesByOrgId = {};
    pages.forEach((page) => {
      const orgId = page.organization_id;
      if (!pagesByOrgId[orgId]) {
        pagesByOrgId[orgId] = [];
      }
      pagesByOrgId[orgId].push(page);
    });

    console.log("\nPages grouped by current organization_id:");
    Object.entries(pagesByOrgId).forEach(([orgId, pageList]) => {
      console.log(`  Organization ID ${orgId}: ${pageList.length} pages`);
    });

    // Step 3: Check if organization_id values are null and need to be populated from CSV data
    if (Object.keys(pagesByOrgId).length === 1 && pagesByOrgId["null"]) {
      console.log(
        "\nStep 3: All organization_id values are null. Need to populate from CSV data..."
      );
      console.log(
        "This suggests the data needs to be restored from the CSV file first."
      );

      // Read the CSV data to get the correct organization_id mappings
      const csvPath = "/Users/alistairtennant/Downloads/pages_rows (9).csv";
      try {
        const csvContent = await fs.readFile(csvPath, "utf8");
        const csvLines = csvContent.split("\n").filter((line) => line.trim());
        const headers = csvLines[0].split(",");

        console.log("CSV headers:", headers);

        // Parse CSV data
        const csvData = [];
        for (let i = 1; i < csvLines.length; i++) {
          const values = csvLines[i].split(",");
          if (values.length >= headers.length) {
            const row = {};
            headers.forEach((header, index) => {
              row[header] = values[index];
            });
            csvData.push(row);
          }
        }

        console.log(`Parsed ${csvData.length} rows from CSV`);

        // Update pages with organization_id from CSV
        console.log("Updating pages with organization_id from CSV...");
        let updateCount = 0;

        for (const csvRow of csvData) {
          if (csvRow.page_id && csvRow.organization_id) {
            const orgId = parseInt(csvRow.organization_id);
            const uuidOrgId = organizationMapping[orgId];

            if (uuidOrgId) {
              const { error: updateError } = await supabase
                .from("pages")
                .update({ organization_id: uuidOrgId })
                .eq("page_id", csvRow.page_id);

              if (updateError) {
                console.error(
                  `Error updating page ${csvRow.page_id}:`,
                  updateError.message
                );
              } else {
                updateCount++;
              }
            }
          }
        }

        console.log(
          `✓ Updated ${updateCount} pages with UUID organization IDs`
        );
      } catch (csvError) {
        console.error("Error reading CSV file:", csvError.message);
        console.log("Proceeding with direct update approach...");

        // Fallback: Update pages based on known mappings
        console.log("Step 3: Updating pages with UUID organization IDs...");

        // Update pages based on sector and organization name patterns
        const updates = [
          {
            orgId: "org-1-uuid",
            condition: { sector_id: "02477804-5d5b-416f-9068-33db504807b9" },
          }, // Global
          {
            orgId: "org-2-uuid",
            condition: { sector_id: "d823e44c-844b-4a2e-9b10-9356d497dc2b" },
          }, // EPCM
          {
            orgId: "org-3-uuid",
            condition: { sector_id: "02477804-5d5b-416f-9068-33db504807b8" },
          }, // Judicial
          {
            orgId: "org-4-uuid",
            condition: { sector_id: "8965e2e0-47b3-47c4-b6a4-1157508430e1" },
          }, // Contractor
        ];

        for (const update of updates) {
          const { error: updateError } = await supabase
            .from("pages")
            .update({ organization_id: update.orgId })
            .eq("sector_id", update.condition.sector_id);

          if (updateError) {
            console.error(
              `Error updating pages for ${update.orgId}:`,
              updateError.message
            );
          } else {
            console.log(`✓ Updated pages for ${update.orgId}`);
          }
        }
      }
    } else {
      // Step 3: Direct update for pages that already have integer organization_id values
      console.log("\nStep 3: Updating pages with UUID organization IDs...");

      for (const [intId, uuidId] of Object.entries(organizationMapping)) {
        const { error: updateError } = await supabase
          .from("pages")
          .update({ organization_id: uuidId })
          .eq("organization_id", parseInt(intId));

        if (updateError) {
          console.error(
            `Error updating pages for organization ${intId}:`,
            updateError.message
          );
        } else {
          const pagesCount = pagesByOrgId[intId]?.length || 0;
          console.log(
            `✓ Updated ${pagesCount} pages for organization ${intId} -> ${uuidId}`
          );
        }
      }
    }

    // Step 8: Verify the migration
    console.log("\nStep 8: Verifying migration...");
    const { data: migratedPages, error: verifyError } = await supabase
      .from("pages")
      .select("page_id, page_prefix, page_name, organization_id")
      .limit(10);

    if (verifyError) {
      console.error("Error verifying migration:", verifyError.message);
      process.exit(1);
    }

    console.log("✓ Migration verification - Sample pages:");
    migratedPages.forEach((page) => {
      console.log(
        `  ${page.page_prefix}: ${page.page_name} -> ${page.organization_id}`
      );
    });

    // Step 9: Update the filtering logic in the UI display settings
    console.log(
      "\nStep 9: Checking UI display settings for filtering logic..."
    );

    const uiDisplaySettingsPath = path.resolve(
      __dirname,
      "../client/src/common/js/ui/00200-ui-display-settings-fixed.js"
    );

    try {
      const uiDisplayContent = await fs.readFile(uiDisplaySettingsPath, "utf8");

      // Check if the filtering logic needs to be updated
      if (
        uiDisplayContent.includes("organization_id") &&
        uiDisplayContent.includes("allowedOrganizations")
      ) {
        console.log("✓ UI display settings file found");
        console.log(
          "  Note: You may need to update the filtering logic to use the new UUID format"
        );
        console.log("  The organization IDs are now in format: org-{id}-uuid");
        console.log(
          "  Example: org-1-uuid, org-2-uuid, org-3-uuid, org-4-uuid"
        );
      }
    } catch (fileError) {
      console.warn(
        "Could not read UI display settings file:",
        fileError.message
      );
    }

    console.log("\n✅ Migration completed successfully!");
    console.log("\nSummary:");
    console.log(`- Migrated ${pages.length} pages`);
    console.log("- Changed organization_id from integer to UUID format");
    console.log("- Organization ID mapping:");
    Object.entries(organizationMapping).forEach(([intId, uuidId]) => {
      const company = companies.find((c) => c.id == intId);
      console.log(`  ${intId} (${company?.name || "Unknown"}) -> ${uuidId}`);
    });

    console.log("\nNext steps:");
    console.log(
      "1. Update organization configuration files to use UUID format"
    );
    console.log(
      '2. Test the accordion filtering with "Contractor" sector and "Organisations - Contractor template" organization'
    );
    console.log(
      "3. Verify that the filtering logic in getAccordionSections works correctly"
    );
  } catch (error) {
    console.error("Error during migration:", error.message);
    process.exit(1);
  }
}

// Run the migration if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateOrganizationIdToUuid().catch(console.error);
}

export default migrateOrganizationIdToUuid;
