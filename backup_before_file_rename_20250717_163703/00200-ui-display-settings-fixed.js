/**
 * @fileoverview UI Display Settings Manager - FIXED VERSION
 * Manages visibility and structure of the accordion menu system with proper sector/organization filtering.
 */

import { defaultMockSettings } from "./00200-ui-display-defaults.js";
import { sectionMappings } from "@common/js/config/00200-ui-display-mappings.js";
import sectorConfig from "../config/00200-sector-config.js";
import organizationConfig from "../config/00200-organization-config.js";
import organisationConfig from "../config/00200-organisation-config.js";

const log = (...args) => console.log(...args);

console.log("🚀 Loading UI Display Settings Manager (FIXED)...");

class UIDisplaySettingsManagerFixed {
  constructor() {
    console.log("🏗️ === Initializing UI Display Settings Manager (FIXED) ===");

    /** @type {Map<string, Object>} Settings cache for quick access */
    this.settings = new Map();

    /** @type {boolean} Loading state flag */
    this.isLoading = false;

    /** @type {string} Local storage key for settings */
    this.localStorageKey = "uiDisplaySettings";

    /** @type {boolean} Initialization state flag */
    this.initialized = false;

    /** @type {boolean} Settings applied flag */
    this.settingsApplied = false;

    /** @type {Object} Section to link mappings (will be augmented with DB pages) */
    this.sectionMappings = sectionMappings;

    /** @type {Array<Object>} Cache for pages fetched from the database */
    this.dbPages = [
      {
        page_id: "00200",
        page_name: "All Documents",
        page_prefix: "00200",
        page_slug: "all-documents",
        sector_id: "02477804-5d5b-416f-9068-33db504807b9",
        organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
      },
      {
        page_id: "02050",
        page_name: "Information Technology",
        page_prefix: "02050",
        page_slug: "information-technology",
        sector_id: "02477804-5d5b-416f-9068-33db504807b9",
        organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
      },
      {
        page_id: "03010",
        page_name: "Email Management",
        page_prefix: "03010",
        page_slug: "email-management",
        sector_id: "02477804-5d5b-416f-9068-33db504807b9",
        organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
      },
    ];

    console.log(
      "📦 Manager constructed with mappings:",
      this.sectionMappings ? Object.keys(this.sectionMappings).length : 0
    );
    console.log(
      "📦 Initial fallback pages loaded:",
      this.dbPages.map((p) => p.page_name)
    );
  }

  /**
   * Fetches pages from the database with hierarchical structure and updates internal state.
   * @returns {Promise<void>}
   */
  async fetchPagesFromDatabase() {
    console.log(
      "🔄 [Settings FIXED] Fetching pages with hierarchy from database..."
    );

    // Define fallback pages that should always be available
    const fallbackPages = [
      {
        page_id: "00200",
        page_name: "All Documents",
        page_prefix: "00200",
        page_slug: "all-documents",
        sector_id: "02477804-5d5b-416f-9068-33db504807b9",
        organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
      },
      {
        page_id: "02050",
        page_name: "Information Technology",
        page_prefix: "02050",
        page_slug: "information-technology",
        sector_id: "02477804-5d5b-416f-9068-33db504807b9",
        organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
      },
      {
        page_id: "03010",
        page_name: "Email Management",
        page_prefix: "03010",
        page_slug: "email-management",
        sector_id: "02477804-5d5b-416f-9068-33db504807b9",
        organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
      },
    ];

    try {
      const response = await fetch("/api/pages/hierarchy");
      if (!response.ok) {
        throw new Error(
          `Failed to fetch pages: ${response.status} ${response.statusText}`
        );
      }
      const data = await response.json();

      if (data.pages && data.pages.length > 0) {
        this.dbPages = data.pages;
        console.log(
          `✅ [Settings FIXED] Fetched ${this.dbPages.length} pages with hierarchy from database.`
        );
        console.log(
          "📊 [Settings FIXED] Sample page data:",
          this.dbPages.slice(0, 3)
        );
      } else {
        // No pages returned, use fallback
        this.dbPages = fallbackPages;
        console.log(
          "⚠️ [Settings FIXED] No pages returned from hierarchy endpoint, using fallback pages"
        );
      }
    } catch (error) {
      console.error(
        "❌ [Settings FIXED] Error fetching pages from database:",
        error
      );
      // Fallback to original endpoint if hierarchy endpoint fails
      try {
        const fallbackResponse = await fetch("/api/pages");
        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          if (fallbackData.pages && fallbackData.pages.length > 0) {
            this.dbPages = fallbackData.pages;
            console.log(
              `⚠️ [Settings FIXED] Using fallback endpoint, fetched ${this.dbPages.length} pages.`
            );
          } else {
            // No pages from fallback endpoint either, use static fallback
            this.dbPages = fallbackPages;
            console.log(
              "⚠️ [Settings FIXED] No pages from fallback endpoint, using static fallback pages"
            );
          }
        } else {
          // When API fails completely, use static fallback pages
          this.dbPages = fallbackPages;
          console.log(
            "⚠️ [Settings FIXED] API completely failed, using static fallback pages"
          );
        }
      } catch (fallbackError) {
        console.error(
          "❌ [Settings FIXED] Fallback fetch also failed, using static pages:",
          fallbackError
        );
        // ALWAYS ensure we have fallback pages, never leave dbPages empty
        this.dbPages = fallbackPages;
        console.log(
          "⚠️ [Settings FIXED] All API calls failed, ensuring fallback pages are available"
        );
      }
    }

    // CRITICAL: Ensure we never have an empty dbPages array
    if (!this.dbPages || this.dbPages.length === 0) {
      console.warn(
        "⚠️ [Settings FIXED] CRITICAL: dbPages is empty, forcing fallback pages"
      );
      this.dbPages = fallbackPages;
    }

    console.log(
      `📦 [Settings FIXED] Final dbPages count: ${this.dbPages.length}`
    );
    console.log(
      `📦 [Settings FIXED] Final dbPages titles: ${this.dbPages.map((p) => p.page_name).join(", ")}`
    );
  }

  /**
   * Get accordion sections based on settings, sector, and organization mappings - FIXED VERSION
   * @returns {Array} Array of section configurations
   */
  getAccordionSections() {
    console.log("🔄 === [Settings FIXED] Starting getAccordionSections ===");
    try {
      if (!this.sectionMappings) {
        console.error(
          "❌ [Settings FIXED] getAccordionSections: No section mappings available!"
        );
        return [];
      }

      let sections = [];
      const activeSector = sectorConfig.getActiveSector();
      const activeOrganization = organizationConfig.getActiveOrganization();

      console.log(`[Settings FIXED] Active sector:`, activeSector);
      console.log(`[Settings FIXED] Active organization:`, activeOrganization);

      // Get active sector and organization details with proper fallback handling
      const activeSectorsFromConfig = sectorConfig.getActiveSector();
      const activeSectorNames = Array.isArray(activeSectorsFromConfig)
        ? activeSectorsFromConfig.map((s) => s.sector_name)
        : activeSectorsFromConfig
          ? [activeSectorsFromConfig.sector_name]
          : [];

      // If no sectors are active or empty array, show ALL sectors
      const isAllSectorsSelected =
        !activeSectorNames ||
        activeSectorNames.length === 0 ||
        activeSectorNames.length === sectorConfig.getAllSectors().length;

      const activeOrg = organizationConfig.getActiveOrganization();
      const activeOrgNames = Array.isArray(activeOrg)
        ? activeOrg.map((o) => o.organization_name)
        : activeOrg
          ? [activeOrg.organization_name]
          : [];
      const activeOrgName = activeOrgNames.join(", ");

      // Get organisations from the new organisations table
      const activeOrgFromOrganisations =
        organisationConfig.getActiveOrganisation();
      const activeOrgNamesFromOrganisations = Array.isArray(
        activeOrgFromOrganisations
      )
        ? activeOrgFromOrganisations.map((o) => o.organisation_name)
        : activeOrgFromOrganisations
          ? [activeOrgFromOrganisations.organisation_name]
          : [];

      // If no organisations are active or empty array, show ALL organisations
      const isAllOrganisationsSelected =
        !activeOrgNamesFromOrganisations ||
        activeOrgNamesFromOrganisations.length === 0 ||
        activeOrgNamesFromOrganisations.length ===
          organisationConfig.getAllOrganisations().length;

      console.log(
        `[Settings FIXED] Active sector names: ${activeSectorNames.join(", ")} (All sectors: ${isAllSectorsSelected})`
      );
      console.log(
        `[Settings FIXED] Active organization names: ${activeOrgName}`
      );
      console.log(
        `[Settings FIXED] Active organisation names: ${activeOrgNamesFromOrganisations.join(", ")} (All organisations: ${isAllOrganisationsSelected})`
      );

      // FIXED APPROACH: Use the new organisations table data for filtering
      // Get organisations from the new organisations table
      const allOrganisations = organisationConfig.getAllOrganisations();

      // Check if "Organisations - All" is selected or if all organisations are selected
      const isOrganisationsAllSelected =
        activeOrgNamesFromOrganisations.includes("Organisations - All") ||
        activeOrgNamesFromOrganisations.length === 0 ||
        activeOrgNamesFromOrganisations.length === allOrganisations.length;

      console.log(
        `[Settings FIXED] Organisation filtering - All selected: ${isOrganisationsAllSelected}, Active: ${activeOrgNamesFromOrganisations.join(", ")}`
      );

      // DYNAMIC APPROACH: Build sector mappings from the active sectors
      // This automatically handles new sectors without code changes
      const allSectors = sectorConfig.getAllSectors();
      const sectorNameToUuidMapping = {};

      // Build dynamic mapping from sector config
      allSectors.forEach((sector) => {
        sectorNameToUuidMapping[sector.sector_name] = sector.sector_id;
      });

      console.log(
        `[Settings FIXED] Dynamic sector mappings:`,
        sectorNameToUuidMapping
      );

      // Get sector UUIDs to filter by - if all sectors selected, include all sector UUIDs
      let filterSectorUuids;
      if (isAllSectorsSelected) {
        filterSectorUuids = allSectors.map((s) => s.sector_id);
        console.log(
          `[Settings FIXED] All sectors selected - filtering by ALL sector UUIDs: ${filterSectorUuids.join(", ")}`
        );
      } else {
        filterSectorUuids = activeSectorNames
          .map((name) => sectorNameToUuidMapping[name])
          .filter(Boolean);
        console.log(
          `[Settings FIXED] Filtering by specific sector UUIDs: ${filterSectorUuids.join(", ")}`
        );
      }

      // DYNAMIC APPROACH: Build static section sector IDs from sector names
      // This automatically handles new sectors without hardcoded mappings
      const activeSectorIds = activeSectorNames
        .map((name) => {
          // Convert sector name to a consistent ID format
          return name
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9-]/g, "")
            .replace(/-+/g, "-")
            .replace(/^-|-$/g, "");
        })
        .filter(Boolean);

      // Add default 'epcm' if no specific sector is active (for backward compatibility)
      if (activeSectorIds.length === 0) {
        activeSectorIds.push("epcm");
      }

      console.log(
        `[Settings FIXED] Dynamic sector IDs for static sections: ${activeSectorIds.join(", ")}`
      );

      // Helper function to check if a section is allowed for the current organization(s)
      const isAllowedForOrganization = (mapping) => {
        if (
          mapping.allowedOrganizations &&
          Array.isArray(mapping.allowedOrganizations)
        ) {
          return activeOrgNames.some((orgName) =>
            mapping.allowedOrganizations.includes(orgName)
          );
        }
        return true;
      };

      // Helper function to check if a section belongs to any of the active sectors
      const isSectorMatch = (mapping) => {
        // If sector is 'shared', it should always match
        if (mapping.sector === 'shared') {
          return true;
        }
        return activeSectorIds.includes(mapping.sector);
      };

      // Process static sections
      for (const [buttonId, mapping] of Object.entries(this.sectionMappings)) {
        if (buttonId === 'sectors') {
          continue;
        }

        // Special handling for Home section - always include it
        const isHomeSection = mapping.title === 'Home' || mapping.optionId === 100;
        
        // Shared sections should only be included when "All" is selected for sector or organization
        const isSharedSection = mapping.sector === 'shared' || (mapping.allowedOrganizations && mapping.allowedOrganizations.includes('all'));
        
        if (isHomeSection) {
          console.log(`✅ [Settings FIXED] Including ${mapping.title} section (Home section - always included)`);
        } else if (isSharedSection) {
          // Include shared sections if:
          // 1. "All" is selected for sectors or organizations, OR
          // 2. "Shared" is explicitly selected as one of the sectors
          const isSharedSectorSelected = activeSectorNames.includes('Shared');
          
          if (isAllSectorsSelected || isAllOrganisationsSelected || isSharedSectorSelected) {
            console.log(`✅ [Settings FIXED] Including ${mapping.title} section (Shared section - All/Shared selected: All sectors=${isAllSectorsSelected}, All orgs=${isAllOrganisationsSelected}, Shared sector=${isSharedSectorSelected})`);
          } else {
            console.log(`⏭️ [Settings FIXED] Skipping shared section ${mapping.title} - specific sector/org selected without Shared`);
            continue;
          }
        } else {
          // Regular sections - check organization and sector filters
          const allowedByOrg = isAllowedForOrganization(mapping);
          const matchesSector = isSectorMatch(mapping);

          if (!allowedByOrg || !matchesSector) {
            console.log(`⏭️ [Settings FIXED] Skipping static section ${mapping.title} due to organization/sector filter.`);
            continue;
          } else {
            console.log(`✅ [Settings FIXED] Including ${mapping.title} section (matches sector/org filters)`);
          }
        }

        const setting = this.settings.get(mapping.optionId.toString());
        if (setting && !setting.is_visible) {
          continue;
        }

        const processedLinks = this.processLinks(mapping.links);
        const section = {
          id: buttonId,
          title: mapping.title,
          links: processedLinks,
          visible: setting ? setting.is_visible : true,
          optionId: mapping.optionId,
          order: mapping.order, // Include order property for sorting
          sector: mapping.sector,
          allowedOrganizations: mapping.allowedOrganizations,
        };

        // Process subsections
        if (mapping.subsections) {
          section.subsections = {};
          let tempSubsections = [];
          for (const [subId, subMapping] of Object.entries(
            mapping.subsections
          )) {
            // For shared sections, always include subsections
            const subAllowedByOrg = isSharedSection || isAllowedForOrganization(subMapping);
            const subMatchesSector = isSharedSection || isSectorMatch(subMapping);

            if (!subAllowedByOrg || !subMatchesSector) {
              console.log(`⏭️ [Settings FIXED] Skipping subsection ${subMapping.title} due to organization/sector filter.`);
              continue;
            }

            const subSetting = this.settings.get(
              subMapping.optionId.toString()
            );
            if (subSetting && !subSetting.is_visible) {
              console.log(`⏭️ [Settings FIXED] Skipping subsection ${subMapping.title} due to visibility setting.`);
              continue;
            }

            const processedSubLinks = this.processLinks(subMapping.links);
            tempSubsections.push({
              id: subId,
              title: subMapping.title,
              links: processedSubLinks,
              optionId: subMapping.optionId,
              visible: subSetting ? subSetting.is_visible : true,
              sector: subMapping.sector,
              allowedOrganizations: subMapping.allowedOrganizations,
            });
            
            console.log(`✅ [Settings FIXED] Added subsection ${subMapping.title} to ${mapping.title}`);
          }
          tempSubsections.sort((a, b) => a.title.localeCompare(b.title));
          tempSubsections.forEach((sub) => {
            section.subsections[sub.id] = sub;
          });
        }

        // Add standard Document Control and Email Management links to shared sections
        if (isSharedSection && mapping.title === 'Information Technology') {
          console.log(`[Settings FIXED] Adding standard Document Control and Email Management links to shared IT section`);
          
          // Add standard Document Control link
          section.links.push({
            url: '00200-all-documents.html',
            title: 'Document Control',
            type: 'document',
            visible: true,
            linkType: 'document-control'
          });
          
          // Add standard Email Management link
          section.links.push({
            url: '03010-email-management.html',
            title: 'Email Management',
            type: 'document',
            visible: true,
            linkType: 'email-management'
          });
          
          console.log(`✅ [Settings FIXED] Added standard links to IT section`);
        }
        sections.push(section);
      }

      // Now process database pages with FIXED filtering
      console.log(
        `[Settings FIXED] Processing ${this.dbPages.length} pages from database with FIXED filtering.`
      );

      // Declare orgFilteredPages at function scope
      let orgFilteredPages;

      // Special handling for fallback pages - bypass all filtering
      if (
        this.dbPages.length <= 3 &&
        this.dbPages.some((p) => p.page_name === "All Documents") &&
        this.dbPages.some((p) => p.page_name === "Information Technology") &&
        this.dbPages.some((p) => p.page_name === "Email Management")
      ) {
        console.log(
          "[Settings FIXED] Using fallback pages - bypassing all filtering"
        );
        orgFilteredPages = [...this.dbPages]; // Create copy of fallback pages
      } else {
        // Normal filtering for non-fallback pages
        orgFilteredPages = this.dbPages.filter((page) => {
          // If "Organisations - All" is selected, include all pages (no organisation filtering)
          if (isOrganisationsAllSelected) {
            console.log(
              `[Settings FIXED] Page ${page.page_name} (org: ${page.organisation_id || page.organization_id}) included (Organisations - All selected)`
            );
            return true;
          }

      // Get the organisation IDs from the new organisations table
      const allOrganisations = organisationConfig.getAllOrganisations();
      const activeOrgFromOrganisations = organisationConfig.getActiveOrganisation();
      
      // Handle both array and single object cases for active organisation
      const activeOrgs = Array.isArray(activeOrgFromOrganisations) 
        ? activeOrgFromOrganisations 
        : activeOrgFromOrganisations ? [activeOrgFromOrganisations] : [];

      // Get organisation IDs to filter by
      const filterOrgIds = activeOrgs.map(org => org.organisation_id).filter(Boolean);

      // If no active organisations selected, show all pages
      if (filterOrgIds.length === 0) {
        console.log(`[Settings FIXED] No active organisations selected - showing all pages`);
        return true;
      }

      // Check if page's organisation_id matches any of our filter IDs
      // Use organisation_id if available, fallback to organization_id for backward compatibility
      const pageOrgId = page.organisation_id || page.organization_id;
      
      // FIXED: Map organization names to their corresponding page organization IDs
      // "Organisations - EPCM" should show pages from organization ID "3cb504bb-0699-44a7-b0f3-6771e7efab3a"
      // "Organisations - Shared" should show pages from organization ID "08e53dd8-2a7f-470d-8d5f-9c97d24a53af"
      const activeOrgNames = activeOrgs.map(org => org.organisation_name);
      let pageMatches = filterOrgIds.includes(pageOrgId);
      
      // Special mapping for organization names to page organization IDs
      if (!pageMatches && activeOrgNames.includes('Organisations - EPCM')) {
        // EPCM organization should see pages from the main EPCM organization
        pageMatches = pageOrgId === '3cb504bb-0699-44a7-b0f3-6771e7efab3a';
      }
      
      if (!pageMatches && activeOrgNames.includes('Organisations - Shared')) {
        // Shared organization should see shared pages
        pageMatches = pageOrgId === '08e53dd8-2a7f-470d-8d5f-9c97d24a53af';
      }
      
      if (!pageMatches && activeOrgNames.includes('Organisations - All')) {
        // "All" organization should see all pages
        pageMatches = true;
      }
          console.log(
            `[Settings FIXED] Page ${page.page_name} (org: ${pageOrgId}) matches org filter: ${pageMatches}`
          );
          return pageMatches;
        });
      }

      console.log(
        `[Settings FIXED] After organization filtering: ${orgFilteredPages.length} pages`
      );

      // Filter pages by sector (skip for fallback pages)
      let sectorAndOrgFilteredPages;
      if (
        this.dbPages.length <= 3 &&
        this.dbPages.some((p) => p.page_name === "All Documents") &&
        this.dbPages.some((p) => p.page_name === "Information Technology") &&
        this.dbPages.some((p) => p.page_name === "Email Management")
      ) {
        console.log(
          "[Settings FIXED] Using fallback pages - skipping sector filtering"
        );
        sectorAndOrgFilteredPages = orgFilteredPages;
      } else {
        sectorAndOrgFilteredPages = orgFilteredPages.filter((page) => {
          // Check if page's sector_id matches any of our filter UUIDs
          const pageMatches = filterSectorUuids.includes(page.sector_id);
          console.log(
            `[Settings FIXED] Page ${page.page_name} (sector: ${page.sector_id}, org: ${page.organization_id}) matches sector filter: ${pageMatches}`
          );
          return pageMatches;
        });
      }

      console.log(
        `[Settings FIXED] After sector filtering: ${sectorAndOrgFilteredPages.length} pages`
      );

      // Separate top-level pages from sub-pages
      const topLevelPages = sectorAndOrgFilteredPages.filter(
        (page) => !page.parent_page_id
      );
      const subPages = sectorAndOrgFilteredPages.filter(
        (page) => page.parent_page_id
      );

      console.log(
        `[Settings FIXED] Top-level pages: ${topLevelPages.length}, Sub-pages: ${subPages.length}`
      );

      // Create a map for quick parent lookup
      const pageMap = new Map();
      sectorAndOrgFilteredPages.forEach((page) =>
        pageMap.set(page.page_id, page)
      );

      // Process top-level pages with comprehensive deduplication
      const processedTitles = new Set();

      // First, collect all existing static section titles to avoid duplicates
      const existingStaticTitles = new Set(
        sections.map((section) => section.title)
      );
      console.log(
        `[Settings FIXED] Existing static section titles:`,
        Array.from(existingStaticTitles)
      );

      console.log(
        `[Settings FIXED] === PROCESSING ${topLevelPages.length} TOP-LEVEL PAGES ===`
      );
      topLevelPages.forEach((dbPage, index) => {
        console.log(
          `[Settings FIXED] Processing page ${index + 1}/${topLevelPages.length}: ${dbPage.page_name}, Prefix: ${dbPage.page_prefix}`
        );

        // Construct the page URL and title first
        // Special handling for home page to avoid routing conflicts
        let pageUrl;
        if ((dbPage.page_prefix === "00100" || dbPage.page_prefix === "0100") && dbPage.page_slug === "home") {
          pageUrl = "0100-home.html"; // Use 4-digit prefix consistently
        } else {
          pageUrl = `${dbPage.page_prefix}-${dbPage.page_slug}.html`;
        }
        let pageTitle = dbPage.page_name;

        // Apply title processing for Contractor sector
        if (
          dbPage.sector_id === "8965e2e0-47b3-47c4-b6a4-1157508430e1" &&
          pageTitle.startsWith("Project Controls ")
        ) {
          pageTitle = pageTitle.replace("Project Controls ", "");
          console.log(
            `[Settings FIXED] Removed "Project Controls" prefix: "${dbPage.page_name}" -> "${pageTitle}"`
          );
        }

        // Check if this title already exists in static sections
        if (existingStaticTitles.has(pageTitle)) {
          console.log(
            `[Settings FIXED] Page "${pageTitle}" already exists as static section, skipping database entry.`
          );
          return;
        }

        // SPECIAL HANDLING FOR FALLBACK PAGES - Allow all fallback pages through
        const isFallbackPage =
          this.dbPages.length <= 3 &&
          this.dbPages.some((p) => p.page_name === "All Documents") &&
          this.dbPages.some((p) => p.page_name === "Information Technology") &&
          this.dbPages.some((p) => p.page_name === "Email Management");

        if (isFallbackPage) {
          console.log(
            `[Settings FIXED] ✅ FALLBACK PAGE DETECTED - Allowing ${pageTitle} (${dbPage.page_prefix}) to pass through all filters`
          );
        } else {
          // Normal filtering for non-fallback pages
          // Skip ALL Email Management pages from appearing as main sections
          // since they are now added as links within other sections
          // But allow ONE Document Control main section (00900)
          if (dbPage.page_name === "Email Management") {
            console.log(
              `[Settings FIXED] Skipping ${pageTitle} main section (${dbPage.page_prefix}) - these are now added as links within other sections`
            );
            return;
          }

          // Skip duplicate Document Control entries, but keep the main one (00900)
          if (
            dbPage.page_name === "Document Control" &&
            dbPage.page_prefix !== "00900"
          ) {
            console.log(
              `[Settings FIXED] Skipping duplicate ${pageTitle} main section (${dbPage.page_prefix}) - keeping only the main Document Control (00900)`
            );
            return;
          }

          // Skip Auth Callback pages (00175) - these are system pages, not user navigation
          if (
            dbPage.page_prefix === "00175" ||
            dbPage.page_name === "Auth Callback"
          ) {
            console.log(
              `[Settings FIXED] Skipping ${pageTitle} main section (${dbPage.page_prefix}) - Auth Callback is a system page, not for user navigation`
            );
            return;
          }

          // Skip All Documents pages (00200) - these should not be main accordion buttons
          if (
            dbPage.page_prefix === "00200" ||
            dbPage.page_name === "All Documents"
          ) {
            console.log(
              `[Settings FIXED] Skipping ${pageTitle} main section (${dbPage.page_prefix}) - All Documents should not be a main accordion button`
            );
            return;
          }

          // Skip E/D prefixed pages from appearing as main sections - they should be links only
          // But allow specific exceptions for main pages
          if (
            (dbPage.page_prefix.startsWith("E") &&
              dbPage.page_prefix !== "E03010") ||
            (dbPage.page_prefix.startsWith("D") &&
              dbPage.page_prefix !== "D00900")
          ) {
            console.log(
              `[Settings FIXED] Skipping E/D prefixed page ${pageTitle} (${dbPage.page_prefix}) - these are added as links within other sections`
            );
            return;
          }
        }

        const buttonId = `accordion-button-${dbPage.page_prefix}`;
        const optionId = parseInt(dbPage.page_prefix, 10);

        const newPageSection = {
          id: buttonId,
          title: pageTitle,
          links: [
            { url: pageUrl, title: pageTitle, type: "document", visible: true },
          ],
          visible: true,
          optionId: optionId,
          sector: "database", // Mark as database-sourced
          allowedOrganizations: [dbPage.organization_id],
          subsections: {},
        };

        // Find and add child pages for this parent
        const childPages = subPages.filter(
          (subPage) => subPage.parent_page_id === dbPage.page_id
        );
        if (childPages.length > 0) {
          console.log(
            `[Settings FIXED] Found ${childPages.length} child pages for ${dbPage.page_name}`
          );

          // Sort child pages by display_order
          childPages.sort((a, b) => {
            const orderA = a.display_order || 999;
            const orderB = b.display_order || 999;
            return orderA - orderB;
          });

          childPages.forEach((childPage) => {
            const childUrl = `${childPage.page_prefix}-${childPage.page_slug}.html`;
            let childTitle = childPage.page_name;

            // Apply same title processing to child pages
            if (
              childPage.sector_id === "8965e2e0-47b3-47c4-b6a4-1157508430e1" &&
              childTitle.startsWith("Project Controls ")
            ) {
              childTitle = childTitle.replace("Project Controls ", "");
            }

            const childButtonId = `accordion-button-${childPage.page_prefix}`;
            const childOptionId = parseInt(childPage.page_prefix, 10);

            const childSubsection = {
              id: childButtonId,
              title: childTitle,
              links: [
                {
                  url: childUrl,
                  title: childTitle,
                  type: "document",
                  visible: true,
                },
              ],
              visible: true,
              optionId: childOptionId,
              sector: "database",
              allowedOrganizations: [childPage.organization_id],
              display_order: childPage.display_order,
            };

            // Add standard Document Control and Email Management links to subsections as well
            if (
              !childPage.page_name.includes("Document Control") &&
              !childPage.page_name.includes("Email Management")
            ) {
              console.log(
                `[Settings FIXED] Adding standard Document Control and Email Management links to subsection ${childTitle}`
              );

              // Add standard Document Control link (All Documents page)
              childSubsection.links.push({
                url: "00200-all-documents.html",
                title: "Document Control",
                type: "document",
                visible: true,
                isSubsectionLink: true,
                subsectionKey: childButtonId,
              });

              // Add standard Email Management link (main page)
              childSubsection.links.push({
                url: "03010-email-management.html",
                title: "Email Management",
                type: "document",
                visible: true,
                isSubsectionLink: true,
                subsectionKey: childButtonId,
              });

              console.log(
                `[Settings FIXED] ✅ Added standard Document Control and Email Management links to subsection ${childTitle}`
              );
            }

            // Only add the subsection, do NOT add subsection links to main section's links array
            // This prevents duplication where items appear both as regular links and as sub-buttons
            newPageSection.subsections[childButtonId] = childSubsection;

            console.log(
              `[Settings FIXED] Added child page "${childTitle}" to parent "${pageTitle}"`
            );
          });
        }

        // Add standard Document Control and Email Management links to each discipline section
        // Only add these links for regular discipline pages (not for Document Control/Email Management pages themselves)
        if (
          !dbPage.page_name.includes("Document Control") &&
          !dbPage.page_name.includes("Email Management")
        ) {
          console.log(
            `[Settings FIXED] Adding standard Document Control and Email Management links to ${pageTitle}`
          );

          // Check if Document Control link should be added (not removed by user)
          if (!this.isLinkRemoved(buttonId, "document-control")) {
            // Add standard Document Control link (All Documents page for non-Document Control sections)
            newPageSection.links.push({
              url: "00200-all-documents.html",
              title: "Document Control",
              type: "document",
              visible: true,
              linkType: "document-control", // Add identifier for removal functionality
            });
          }

          // Check if Email Management link should be added (not removed by user)
          if (!this.isLinkRemoved(buttonId, "email-management")) {
            // Add standard Email Management link (main page)
            newPageSection.links.push({
              url: "03010-email-management.html",
              title: "Email Management",
              type: "document",
              visible: true,
              linkType: "email-management", // Add identifier for removal functionality
            });
          }

          console.log(
            `[Settings FIXED] ✅ Added standard Document Control and Email Management links to ${pageTitle}`
          );
        } else if (dbPage.page_name.includes("Document Control")) {
          console.log(
            `[Settings FIXED] Adding Email Management link to Document Control main section ${pageTitle}`
          );

          // Check if Email Management link should be added (not removed by user)
          if (!this.isLinkRemoved(buttonId, "email-management")) {
            // For the main Document Control section, add Email Management link
            newPageSection.links.push({
              url: "03010-email-management.html",
              title: "Email Management",
              type: "document",
              visible: true,
              linkType: "email-management", // Add identifier for removal functionality
            });
          }

          console.log(
            `[Settings FIXED] ✅ Added Email Management link to Document Control main section ${pageTitle}`
          );
        }

        sections.push(newPageSection);
        console.log(
          `[Settings FIXED] ✅ SUCCESSFULLY ADDED DB page ${dbPage.page_name} as new section with ${childPages.length} subsections.`
        );
        console.log(`[Settings FIXED] Section details:`, {
          id: newPageSection.id,
          title: newPageSection.title,
          linksCount: newPageSection.links.length,
          visible: newPageSection.visible,
        });
      });

      // Process orphaned sub-pages
      subPages.forEach((subPage) => {
        if (!pageMap.has(subPage.parent_page_id)) {
          console.log(
            `[Settings FIXED] Found orphaned sub-page: ${subPage.page_name}, treating as top-level`
          );

          const pageUrl = `${subPage.page_prefix}-${subPage.page_slug}.html`;
          let pageTitle = subPage.page_name;

          if (
            subPage.sector_id === "8965e2e0-47b3-47c4-b6a4-1157508430e1" &&
            pageTitle.startsWith("Project Controls ")
          ) {
            pageTitle = pageTitle.replace("Project Controls ", "");
          }

          const buttonId = `accordion-button-${subPage.page_prefix}`;
          const optionId = parseInt(subPage.page_prefix, 10);

          sections.push({
            id: buttonId,
            title: pageTitle,
            links: [
              {
                url: pageUrl,
                title: pageTitle,
                type: "document",
                visible: true,
              },
            ],
            visible: true,
            optionId: optionId,
            sector: "database",
            allowedOrganizations: [subPage.organization_id],
          });

          console.log(
            `[Settings FIXED] Added orphaned sub-page ${subPage.page_name} as top-level section.`
          );
        }
      });

      // Sort main sections: Home first (by order), then alphabetically by title
      sections.sort((a, b) => {
        // Home should always be first (has order: 100)
        if (a.order === 100) return -1;
        if (b.order === 100) return 1;

        // For all other sections (including database sections), sort alphabetically by title
        return a.title.localeCompare(b.title);
      });

      console.log(
        `✅ [Settings FIXED] Generated ${sections.length} sections for active sector(s) '${activeSectorNames.join(", ")}' and organization '${activeOrgName}'.`
      );

      // Log section titles for debugging
      console.log(
        "[Settings FIXED] Section titles:",
        sections.map((s) => s.title)
      );
      console.log("[Settings FIXED] Final sections:", sections);

      return sections;
    } catch (error) {
      console.error(
        "❌ [Settings FIXED] Error in getAccordionSections:",
        error
      );
      return [];
    }
  }

  /**
   * Process links for a section
   * @param {Array} links - Array of link URLs or objects with url and title properties
   * @returns {Array} Processed links with titles
   * @private
   */
  processLinks(links) {
    if (!Array.isArray(links)) {
      return [];
    }

    const processed = links.map((linkItem) => {
      // Handle both string URLs and objects with url/title properties
      let url, customTitle;
      if (typeof linkItem === 'string') {
        url = linkItem;
        customTitle = null;
      } else if (typeof linkItem === 'object' && linkItem.url) {
        url = linkItem.url;
        customTitle = linkItem.title;
      } else {
        console.warn('[Settings FIXED] Invalid link item:', linkItem);
        return null;
      }

      const parts = url.split("/");
      const pageName = parts[parts.length - 1].replace(".html", "");
      let title = customTitle; // Use custom title if provided

      // If no custom title, generate from URL
      if (!title) {
        title = pageName
          .split("-")
          .slice(1)
          .join(" ")
          .replace(/([A-Z])/g, " $1")
          .trim();

        // Specific overrides
        if (pageName === "00165-ui-settings") {
          title = "Pages";
        } else if (pageName === "00884-1-director-finance") {
          title = "Director Finance";
        } else if (pageName === "00885-director-hse") {
          title = "Director HSE";
        } else if (pageName === "sector-management") {
          title = "Sector management";
        } else if (pageName === "0200-all-documents") {
          title = "Document control";
        }

        title = title.charAt(0).toUpperCase() + title.slice(1);
      }

      return {
        url,
        title,
        type: url.includes("team-chat") ? "chat" : "document",
        visible: true,
      };
    }).filter(Boolean); // Remove any null entries from invalid link items

    const primaryLink = processed[0];
    const sortedRemainingLinks = processed.slice(1).sort((a, b) => {
      return a.title.localeCompare(b.title);
    });

    return [primaryLink, ...sortedRemainingLinks];
  }

  // Keep all other methods from the original class unchanged

  setActiveSector(sectorNames) {
    sectorConfig.setActiveSector(sectorNames);
  }

  getActiveSector() {
    const active = sectorConfig.getActiveSector();
    if (Array.isArray(active)) {
      return active.map((s) => s.sector_name);
    }
    return active?.sector_name || null;
  }

  getSectorRangeStart(sectorName) {
    const sector = sectorConfig
      .getAllSectors()
      .find((s) => s.sector_name === sectorName);
    return sector ? sector.page_number_prefix_start : null;
  }

  initializeDefaultSettings() {
    console.log("🔄 [Settings FIXED] Initializing Default Settings");
    try {
      if (this.settings.size > 0) {
        return;
      }

      for (const setting of defaultMockSettings) {
        setting.is_visible = true;
        this.settings.set(setting.option_id.toString(), setting);
      }
      console.log(
        "✅ [Settings FIXED] Default settings loaded:",
        this.settings.size
      );
    } catch (error) {
      console.error(
        "❌ [Settings FIXED] Error initializing default settings:",
        error
      );
      throw error;
    }
  }

  async initialize(force = false) {
    console.log(
      "🚀 [Settings FIXED] Starting UI Settings Initialization",
      force ? "(FORCED)" : ""
    );

    if (this.initialized && !force) {
      console.log(
        "⏭️ [Settings FIXED] Already initialized, skipping. Use force=true to re-initialize."
      );
      return;
    }

    try {
      // Initialize sector and organization configs first
      await sectorConfig.initialize();
      await organizationConfig.initialize();

      if (!this.sectionMappings) {
        this.sectionMappings = sectionMappings;
      }

      if (!this.sectionMappings) {
        throw new Error("Failed to load section mappings");
      }

      // Always re-fetch pages from database when initializing
      await this.fetchPagesFromDatabase();

      // Re-load settings if forced or not initialized
      if (force || !this.initialized) {
        await this.loadSettings();
      }

      this.initialized = true;
      console.log("✨ [Settings FIXED] Initialization complete");
      console.log(
        "Active sector:",
        sectorConfig
          .getActiveSector()
          ?.map((s) => s.sector_name)
          .join(", ")
      );
      console.log(
        "Active organization:",
        organizationConfig
          .getActiveOrganization()
          ?.map((o) => o.organization_name)
          .join(", ")
      );
    } catch (error) {
      console.error("❌ [Settings FIXED] Error during initialization:", error);
      this.initializeDefaultSettings();

      // Ensure we have fallback data even if initialization fails
      if (!this.dbPages || this.dbPages.length === 0) {
        this.dbPages = [
          {
            page_id: "00100",
            page_name: "Home",
            page_prefix: "00100",
            page_slug: "home",
            sector_id: "02477804-5d5b-416f-9068-33db504807b9",
            organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
          },
          {
            page_id: "00900",
            page_name: "Document Control",
            page_prefix: "00900",
            page_slug: "document-control",
            sector_id: "02477804-5d5b-416f-9068-33db504807b9",
            organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
          },
          {
            page_id: "03010",
            page_name: "Email Management",
            page_prefix: "03010",
            page_slug: "email-management",
            sector_id: "02477804-5d5b-416f-9068-33db504807b9",
            organization_id: "08e53dd8-2a7f-470d-8d5f-9c97d24a53af",
          },
        ];
      }
    }
  }

  async loadSettings() {
    console.log("🔄 [Settings FIXED] Starting loadSettings");

    if (this.isLoading) {
      return this.settings;
    }

    try {
      this.isLoading = true;

      const storedSettings = localStorage.getItem(this.localStorageKey);
      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings);
        this.settings = new Map(Object.entries(parsedSettings));
        console.log(
          "✅ [Settings FIXED] Settings loaded from localStorage:",
          this.settings.size
        );
      } else {
        this.initializeDefaultSettings();
        this.saveSettings();
      }

      return this.settings;
    } catch (error) {
      console.error("❌ [Settings FIXED] Error loading settings:", error);
      this.initializeDefaultSettings();
      this.saveSettings();
      return this.settings;
    } finally {
      this.isLoading = false;
    }
  }

  saveSettings() {
    try {
      const settingsObject = Object.fromEntries(this.settings);
      localStorage.setItem(
        this.localStorageKey,
        JSON.stringify(settingsObject)
      );
      console.log("✅ [Settings FIXED] Settings saved successfully.");
    } catch (error) {
      console.error("❌ [Settings FIXED] Error saving settings:", error);
    }
  }

  async updateSetting(sectionId, isVisible) {
    if (this.isLoading) {
      return false;
    }

    try {
      this.isLoading = true;
      const setting = this.settings.get(sectionId.toString());
      if (setting) {
        setting.is_visible = isVisible;
        this.updateChildrenVisibility(sectionId, isVisible);
        this.saveSettings();
      }
      return true;
    } catch (error) {
      console.error("❌ [Settings FIXED] Error updating setting:", error);
      return false;
    } finally {
      this.isLoading = false;
    }
  }

  updateChildrenVisibility(parentId, isVisible) {
    for (const [id, setting] of this.settings) {
      if (setting.parent_id === parentId) {
        setting.is_visible = isVisible;
        this.updateChildrenVisibility(id, isVisible);
      }
    }
  }

  async deleteSetting(optionId) {
    if (this.isLoading) {
      return false;
    }

    try {
      this.isLoading = true;
      const stringOptionId = optionId.toString();

      if (this.settings.has(stringOptionId)) {
        this.settings.delete(stringOptionId);
        this.saveSettings();
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error(
        `❌ [Settings FIXED] Error deleting setting ${optionId}:`,
        error
      );
      return false;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Remove Document Control and Email Management links from a specific section
   * @param {string} sectionId - The section ID to remove links from
   * @param {string} linkType - 'document-control' or 'email-management'
   * @returns {Promise<boolean>} Success status
   */
  async removeLinkFromSection(sectionId, linkType) {
    if (this.isLoading) {
      return false;
    }

    try {
      this.isLoading = true;
      console.log(
        `🗑️ [Settings FIXED] Removing ${linkType} link from section ${sectionId}`
      );

      // Store the removal preference in localStorage
      const removalKey = `linkRemoval_${sectionId}_${linkType}`;
      localStorage.setItem(removalKey, "true");

      console.log(
        `✅ [Settings FIXED] ${linkType} link removal preference saved for section ${sectionId}`
      );
      return true;
    } catch (error) {
      console.error(
        `❌ [Settings FIXED] Error removing ${linkType} link from section ${sectionId}:`,
        error
      );
      return false;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Check if a link should be excluded from a section
   * @param {string} sectionId - The section ID to check
   * @param {string} linkType - 'document-control' or 'email-management'
   * @returns {boolean} True if link should be excluded
   */
  isLinkRemoved(sectionId, linkType) {
    const removalKey = `linkRemoval_${sectionId}_${linkType}`;
    return localStorage.getItem(removalKey) === "true";
  }

  /**
   * Restore a removed link to a section
   * @param {string} sectionId - The section ID to restore link to
   * @param {string} linkType - 'document-control' or 'email-management'
   * @returns {Promise<boolean>} Success status
   */
  async restoreLinkToSection(sectionId, linkType) {
    if (this.isLoading) {
      return false;
    }

    try {
      this.isLoading = true;
      console.log(
        `🔄 [Settings FIXED] Restoring ${linkType} link to section ${sectionId}`
      );

      // Remove the removal preference from localStorage
      const removalKey = `linkRemoval_${sectionId}_${linkType}`;
      localStorage.removeItem(removalKey);

      console.log(
        `✅ [Settings FIXED] ${linkType} link restored to section ${sectionId}`
      );
      return true;
    } catch (error) {
      console.error(
        `❌ [Settings FIXED] Error restoring ${linkType} link to section ${sectionId}:`,
        error
      );
      return false;
    } finally {
      this.isLoading = false;
    }
  }

  isVisible(optionId) {
    const setting = this.settings.get(optionId.toString());
    return setting ? setting.is_visible : true;
  }

  async applySettings(force = false) {
    console.log(
      "🔄 [Settings FIXED] Applying All Settings",
      force ? "(FORCED)" : ""
    );

    if (!this.initialized) {
      console.warn(
        "⚠️ [Settings FIXED] Cannot apply settings before initialization"
      );
      return;
    }

    if (this.settingsApplied && !force) {
      console.log(
        "⏭️ [Settings FIXED] Settings already applied, skipping. Use force=true to re-apply."
      );
      return;
    }

    // Force re-fetch of pages to ensure we have latest data
    await this.fetchPagesFromDatabase();

    this.settingsApplied = true;
    console.log("✨ [Settings FIXED] All settings applied conceptually.");
  }

  isParentVisible(element) {
    console.warn(
      "⚠️ [Settings FIXED] isParentVisible called, but direct DOM manipulation is disabled."
    );
    try {
      let parent = element.closest(".accordion-section");
      while (parent) {
        const sectionId = parent.getAttribute("data-section-id");
        if (sectionId) {
          const buttonId = parent.querySelector(".accordion-button")?.id;
          if (!buttonId) return true;

          const mapping = this.sectionMappings[buttonId];
          if (
            mapping &&
            !this.settings.get(mapping.optionId.toString())?.is_visible
          ) {
            return false;
          }
        }
        parent = parent.parentElement.closest(".accordion-section");
      }
      return true;
    } catch (error) {
      console.error(
        "❌ [Settings FIXED] Error checking parent visibility:",
        error
      );
      return false;
    }
  }

  getSettings() {
    return this.settings;
  }
}

// Export a singleton instance
const instanceFixed = new UIDisplaySettingsManagerFixed();
console.log("✨ UI Display Settings Manager (FIXED) singleton created");
export default instanceFixed;
