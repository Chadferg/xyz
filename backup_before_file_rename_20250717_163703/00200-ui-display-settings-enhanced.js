/**
 * @fileoverview UI Display Settings Manager - ENHANCED VERSION
 * Manages visibility and structure of the accordion menu system with improved hierarchical processing.
 */

import { defaultMockSettings } from "./00200-ui-display-defaults.js";
import { sectionMappings } from "@common/js/config/00200-ui-display-mappings.js";
import sectorConfig from "../config/00200-sector-config.js";
import organizationConfig from "../config/00200-organization-config.js";

const log = (...args) => console.log(...args);

console.log("🚀 Loading UI Display Settings Manager (ENHANCED)...");

class UIDisplaySettingsManagerEnhanced {
  constructor() {
    console.log("🏗️ === Initializing UI Display Settings Manager (ENHANCED) ===");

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
    this.dbPages = [];

    console.log(
      "📦 Manager constructed with mappings:",
      this.sectionMappings ? Object.keys(this.sectionMappings).length : 0
    );
  }

  /**
   * Fetches pages from the database with hierarchical structure and updates internal state.
   * @returns {Promise<void>}
   */
  async fetchPagesFromDatabase() {
    console.log("🔄 [Settings ENHANCED] Fetching pages with hierarchy from database...");
    try {
      const response = await fetch('/api/pages/hierarchy');
      if (!response.ok) {
        throw new Error(`Failed to fetch pages: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      this.dbPages = data.pages || [];
      console.log(`✅ [Settings ENHANCED] Fetched ${this.dbPages.length} pages with hierarchy from database.`);
      console.log("📊 [Settings ENHANCED] Sample page data:", this.dbPages.slice(0, 3));
    } catch (error) {
      console.error("❌ [Settings ENHANCED] Error fetching pages from database:", error);
      // Fallback to original endpoint if hierarchy endpoint fails
      try {
        const fallbackResponse = await fetch('/api/pages');
        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          this.dbPages = fallbackData.pages || [];
          console.log(`⚠️ [Settings ENHANCED] Using fallback endpoint, fetched ${this.dbPages.length} pages.`);
        } else {
          this.dbPages = [];
        }
      } catch (fallbackError) {
        console.error("❌ [Settings ENHANCED] Fallback fetch also failed:", fallbackError);
        this.dbPages = [];
      }
    }
  }

  /**
   * Get accordion sections based on settings, sector, and organization mappings - ENHANCED VERSION
   * @returns {Array} Array of section configurations
   */
  getAccordionSections() {
    console.log("🔄 === [Settings ENHANCED] Starting getAccordionSections ===");
    try {
      if (!this.sectionMappings) {
        console.error("❌ [Settings ENHANCED] getAccordionSections: No section mappings available!");
        return [];
      }

      let sections = [];
      const activeSector = sectorConfig.getActiveSector();
      const activeOrganization = organizationConfig.getActiveOrganization();

      console.log(`[Settings ENHANCED] Active sector:`, activeSector);
      console.log(`[Settings ENHANCED] Active organization:`, activeOrganization);

      // Get active sector and organization details
      const activeSectorsFromConfig = sectorConfig.getActiveSector();
      const activeSectorNames = Array.isArray(activeSectorsFromConfig)
        ? activeSectorsFromConfig.map(s => s.sector_name)
        : (activeSectorsFromConfig ? [activeSectorsFromConfig.sector_name] : []); 

      const activeOrg = organizationConfig.getActiveOrganization();
      const activeOrgNames = Array.isArray(activeOrg) ? activeOrg.map(o => o.organization_name) : (activeOrg ? [activeOrg.organization_name] : ['Organisations - EPCM template']);
      const activeOrgName = activeOrgNames.join(', ');

      console.log(`[Settings ENHANCED] Active sector names: ${activeSectorNames.join(', ')}`);
      console.log(`[Settings ENHANCED] Active organization names: ${activeOrgNames.join(', ')}`);

      // Create mapping from CSV data organization IDs to organization names
      const orgIdToNameMapping = {
        'org-organisations-all-uuid': 'Organisations - All templates',
        'org-organisations-epcm-uuid': 'Organisations - EPCM template', 
        'org-organisations-contractor-uuid': 'Organisations - Contractor template',
        'org-organisations-judicial-uuid': 'Organisations - Judicial template',
        'org-28-uuid': 'Organisations - All templates' // From companies table ID 28
      };

      // Create reverse mapping for filtering
      const orgNameToIdMapping = {};
      Object.entries(orgIdToNameMapping).forEach(([id, name]) => {
        orgNameToIdMapping[name] = id;
      });

      // Get the organization ID we should filter by
      const filterOrgId = activeOrgNames.map(name => orgNameToIdMapping[name]).filter(Boolean);
      console.log(`[Settings ENHANCED] Filtering by organization IDs: ${filterOrgId.join(', ')}`);

      // Create sector UUID mapping from CSV data
      const sectorNameToUuidMapping = {
        'Global': '02477804-5d5b-416f-9068-33db504807b9',
        'Engineering Procurement Construction Management': 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
        'Engineering Procurement Construction': '1bf36038-31d9-4fe9-87c7-03a9843acc9a',
        'Contractor': '8965e2e0-47b3-47c4-b6a4-1157508430e1',
        'Judicial': '02477804-5d5b-416f-9068-33db504807b8'
      };

      // Get sector UUIDs to filter by
      const filterSectorUuids = activeSectorNames.map(name => sectorNameToUuidMapping[name]).filter(Boolean);
      console.log(`[Settings ENHANCED] Filtering by sector UUIDs: ${filterSectorUuids.join(', ')}`);

      // Process static sections first (keeping existing logic for compatibility)
      const sectorMapping = {
        'Templates - All': 'organisations-all',
        'Global': 'global',
        'Engineering Procurement Construction Management': 'epcm',
        'Engineering Procurement Construction': 'epc',
        'Contractor': 'contractor',
        'Judicial': 'judicial'
      };

      const activeSectorIds = activeSectorNames
        .map(name => sectorMapping[name])
        .filter(Boolean);

      // If 'Organisations - All templates' organization is active, show all sections
      if (activeOrgNames.includes('Organisations - All templates')) {
        if (!activeSectorIds.includes('organisations-all')) {
            activeSectorIds.push('organisations-all');
        }
      }
      // Add default 'epcm' if no specific sector is active and 'Organisations - All templates' is not active
      if (activeSectorIds.length === 0 && !activeOrgNames.includes('Organisations - All templates')) {
          activeSectorIds.push('epcm');
      }

      // Helper function to check if a section is allowed for the current organization(s)
      const isAllowedForOrganization = (mapping) => {
        if (activeOrgNames.includes('Organisations - All templates')) {
          return true;
        }
        if (mapping.allowedOrganizations && Array.isArray(mapping.allowedOrganizations)) {
          return activeOrgNames.some(orgName => mapping.allowedOrganizations.includes(orgName));
        }
        return true;
      };

      // Helper function to check if a section belongs to any of the active sectors
      const isSectorMatch = (mapping) => {
        if (activeSectorIds.includes('organisations-all')) {
          return true;
        }
        if (mapping.sector === 'global') {
          return true;
        }
        return activeSectorIds.includes(mapping.sector);
      };

      // Process static sections
      for (const [buttonId, mapping] of Object.entries(this.sectionMappings)) {
        if (buttonId === 'sectors') {
          continue;
        }

        const allowedByOrg = isAllowedForOrganization(mapping);
        const matchesSector = isSectorMatch(mapping);

        if (!allowedByOrg || !matchesSector) {
          console.log(`⏭️ [Settings ENHANCED] Skipping static section ${mapping.title} due to organization/sector filter.`);
          continue;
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
          sector: mapping.sector,
          allowedOrganizations: mapping.allowedOrganizations,
        };

        // Process subsections
        if (mapping.subsections) {
          section.subsections = {};
          let tempSubsections = [];
          for (const [subId, subMapping] of Object.entries(mapping.subsections)) {
            const subAllowedByOrg = isAllowedForOrganization(subMapping);
            const subMatchesSector = isSectorMatch(subMapping);

            if (!subAllowedByOrg || !subMatchesSector) {
              continue;
            }

            const subSetting = this.settings.get(subMapping.optionId.toString());
            if (subSetting && !subSetting.is_visible) {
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
          }
          tempSubsections.sort((a, b) => a.title.localeCompare(b.title));
          tempSubsections.forEach(sub => {
            section.subsections[sub.id] = sub;
          });
        }
        sections.push(section);
      }

      // Now process database pages with ENHANCED filtering and hierarchical processing
      console.log(`[Settings ENHANCED] Processing ${this.dbPages.length} pages from database with ENHANCED filtering.`);
      
      // Enhanced filtering with better organization and sector matching
      const filteredPages = this.dbPages.filter(page => {
        // If "All templates" is active, show all pages
        if (activeOrgNames.includes('Organisations - All templates')) {
          return true;
        }
        
        // Check organization filter
        const orgMatches = filterOrgId.length === 0 || filterOrgId.includes(page.organization_id);
        
        // Check sector filter
        const sectorMatches = filterSectorUuids.length === 0 || filterSectorUuids.includes(page.sector_id);
        
        const pageMatches = orgMatches && sectorMatches;
        console.log(`[Settings ENHANCED] Page "${page.page_name}" (org: ${page.organization_id}, sector: ${page.sector_id}) matches filters: ${pageMatches}`);
        
        return pageMatches;
      });

      console.log(`[Settings ENHANCED] After enhanced filtering: ${filteredPages.length} pages`);

      // Enhanced hierarchical processing
      const { topLevelPages, childPages, pageMap } = this.processHierarchicalData(filteredPages);
      
      console.log(`[Settings ENHANCED] Hierarchical processing results:`);
      console.log(`  - Top-level pages: ${topLevelPages.length}`);
      console.log(`  - Child pages: ${childPages.length}`);
      console.log(`  - Total pages in map: ${pageMap.size}`);

      // Process top-level pages with enhanced deduplication and hierarchy building
      const existingStaticTitles = new Set(sections.map(section => section.title));
      console.log(`[Settings ENHANCED] Existing static section titles:`, Array.from(existingStaticTitles));
      
      topLevelPages.forEach(dbPage => {
        console.log(`[Settings ENHANCED] Processing top-level DB page: "${dbPage.page_name}" (${dbPage.page_prefix})`);

        // Enhanced title processing
        let pageTitle = this.processPageTitle(dbPage);
        
        // Enhanced duplicate checking
        if (this.shouldSkipPage(dbPage, pageTitle, existingStaticTitles)) {
          return;
        }

        // Build the main section
        const newPageSection = this.buildPageSection(dbPage, pageTitle);
        
        // Enhanced child page processing
        const pageChildren = childPages.filter(child => child.parent_page_id === dbPage.page_id);
        if (pageChildren.length > 0) {
          console.log(`[Settings ENHANCED] Found ${pageChildren.length} child pages for "${dbPage.page_name}"`);
          this.processChildPages(pageChildren, newPageSection);
        }

        // Enhanced link addition (Document Control and Email Management)
        this.addStandardLinks(newPageSection, dbPage);

        sections.push(newPageSection);
        console.log(`[Settings ENHANCED] ✅ Added "${dbPage.page_name}" as section with ${pageChildren.length} subsections.`);
      });

      // Process orphaned child pages
      this.processOrphanedPages(childPages, pageMap, sections);

      // Sort main sections alphabetically by title
      sections.sort((a, b) => a.title.localeCompare(b.title));

      console.log(
        `✅ [Settings ENHANCED] Generated ${sections.length} sections for active sector(s) '${activeSectorNames.join(', ')}' and organization '${activeOrgName}'.`
      );
      
      // Enhanced debugging output
      console.log("[Settings ENHANCED] Final section titles:", sections.map(s => s.title));
      console.log("[Settings ENHANCED] Sections with subsections:", sections.filter(s => s.subsections && Object.keys(s.subsections).length > 0).map(s => `${s.title} (${Object.keys(s.subsections).length} subsections)`));
      
      return sections;
     } catch (error) {
       console.error("❌ [Settings ENHANCED] Error in getAccordionSections:", error);
      return [];
    }
  }

  /**
   * Enhanced hierarchical data processing
   * @param {Array} pages - Filtered pages from database
   * @returns {Object} Object containing topLevelPages, childPages, and pageMap
   */
  processHierarchicalData(pages) {
    console.log(`[Settings ENHANCED] Processing hierarchical data for ${pages.length} pages`);
    
    // Create a map for quick page lookup
    const pageMap = new Map();
    pages.forEach(page => pageMap.set(page.page_id, page));
    
    // Separate top-level pages from child pages
    const topLevelPages = pages.filter(page => !page.parent_page_id);
    const childPages = pages.filter(page => page.parent_page_id);
    
    // Validate parent-child relationships
    const validChildPages = childPages.filter(child => {
      const parentExists = pageMap.has(child.parent_page_id);
      if (!parentExists) {
        console.warn(`[Settings ENHANCED] Child page "${child.page_name}" has invalid parent_page_id: ${child.parent_page_id}`);
      }
      return parentExists;
    });
    
    console.log(`[Settings ENHANCED] Hierarchical validation:`);
    console.log(`  - Valid child pages: ${validChildPages.length}/${childPages.length}`);
    console.log(`  - Invalid parent references: ${childPages.length - validChildPages.length}`);
    
    return {
      topLevelPages,
      childPages: validChildPages,
      pageMap
    };
  }

  /**
   * Enhanced page title processing
   * @param {Object} dbPage - Database page object
   * @returns {string} Processed page title
   */
  processPageTitle(dbPage) {
    let pageTitle = dbPage.page_name;

    // Sanitize page title to remove newline characters
    if (pageTitle.includes('\n')) {
      console.warn(`⚠️ [Settings ENHANCED] Found corrupted page name with newline: "${pageTitle}"`);
      pageTitle = pageTitle.replace(/\n/g, ' ');
    }

    // Apply title processing for Contractor sector
    if (dbPage.sector_id === '8965e2e0-47b3-47c4-b6a4-1157508430e1' && pageTitle.startsWith("Project Controls ")) {
      pageTitle = pageTitle.replace("Project Controls ", "");
      console.log(`[Settings ENHANCED] Removed "Project Controls" prefix: "${dbPage.page_name}" -> "${pageTitle}"`);
    }

    return pageTitle;
  }

  /**
   * Enhanced page skipping logic
   * @param {Object} dbPage - Database page object
   * @param {string} pageTitle - Processed page title
   * @param {Set} existingStaticTitles - Set of existing static section titles
   * @returns {boolean} True if page should be skipped
   */
  shouldSkipPage(dbPage, pageTitle, existingStaticTitles) {
    // Check if this title already exists in static sections
    if (existingStaticTitles.has(pageTitle)) {
      console.log(`[Settings ENHANCED] Skipping "${pageTitle}" - already exists as static section`);
      return true;
    }

    // Skip ALL Email Management pages from appearing as main sections
    if (dbPage.page_name === 'Email Management') {
      console.log(`[Settings ENHANCED] Skipping "${pageTitle}" (${dbPage.page_prefix}) - Email Management pages are added as links`);
      return true;
    }
    
    // Skip duplicate Document Control entries, but keep the main one (00900)
    if (dbPage.page_name === 'Document Control' && dbPage.page_prefix !== '00900') {
      console.log(`[Settings ENHANCED] Skipping duplicate "${pageTitle}" (${dbPage.page_prefix}) - keeping only main Document Control (00900)`);
      return true;
    }

    // Skip E/D prefixed pages from appearing as main sections
    if (dbPage.page_prefix.startsWith('E') || dbPage.page_prefix.startsWith('D')) {
      console.log(`[Settings ENHANCED] Skipping E/D prefixed page "${pageTitle}" (${dbPage.page_prefix}) - these are added as links`);
      return true;
    }

    return false;
  }

  /**
   * Build a page section object
   * @param {Object} dbPage - Database page object
   * @param {string} pageTitle - Processed page title
   * @returns {Object} Page section object
   */
  buildPageSection(dbPage, pageTitle) {
    const pageUrl = `${dbPage.page_prefix}-${dbPage.page_slug}.html`;
    const buttonId = `accordion-button-${dbPage.page_prefix}`;
    const optionId = parseInt(dbPage.page_prefix, 10);

    return {
      id: buttonId,
      title: pageTitle,
      links: [{ url: pageUrl, title: pageTitle, type: 'document', visible: true }],
      visible: true,
      optionId: optionId,
      sector: 'database', // Mark as database-sourced
      allowedOrganizations: [dbPage.organization_id],
      subsections: {}
    };
  }

  /**
   * Enhanced child page processing
   * @param {Array} childPages - Array of child pages
   * @param {Object} parentSection - Parent section object to add children to
   */
  processChildPages(childPages, parentSection) {
    // Sort child pages by display_order
    childPages.sort((a, b) => {
      const orderA = a.display_order || 999;
      const orderB = b.display_order || 999;
      return orderA - orderB;
    });

    childPages.forEach(childPage => {
      const childUrl = `${childPage.page_prefix}-${childPage.page_slug}.html`;
      let childTitle = this.processPageTitle(childPage);

      const childButtonId = `accordion-button-${childPage.page_prefix}`;
      const childOptionId = parseInt(childPage.page_prefix, 10);

      const childSubsection = {
        id: childButtonId,
        title: childTitle,
        links: [{ url: childUrl, title: childTitle, type: 'document', visible: true }],
        visible: true,
        optionId: childOptionId,
        sector: 'database',
        allowedOrganizations: [childPage.organization_id],
        display_order: childPage.display_order
      };

      // Add standard links to child pages as well
      this.addStandardLinks(childSubsection, childPage);

      parentSection.subsections[childButtonId] = childSubsection;

      console.log(`[Settings ENHANCED] ✅ Added child page "${childTitle}" to parent "${parentSection.title}"`);
    });
  }

  /**
   * Add standard Document Control and Email Management links
   * @param {Object} section - Section object to add links to
   * @param {Object} dbPage - Database page object
   */
  addStandardLinks(section, dbPage) {
    // Only add these links for regular discipline pages (not for Document Control/Email Management pages themselves)
    if (!dbPage.page_name.includes('Document Control') && !dbPage.page_name.includes('Email Management')) {
      console.log(`[Settings ENHANCED] Adding standard links to "${section.title}"`);
      
      // Add standard Document Control link (main page)
      section.links.push({
        url: '00900-document-control.html',
        title: 'Document Control',
        type: 'document',
        visible: true
      });
      
      // Add standard Email Management link (main page)
      section.links.push({
        url: '03010-email-management.html',
        title: 'Email Management',
        type: 'document',
        visible: true
      });
      
      console.log(`[Settings ENHANCED] ✅ Added standard links to "${section.title}"`);
    }
  }

  /**
   * Process orphaned child pages (children without valid parents)
   * @param {Array} childPages - Array of child pages
   * @param {Map} pageMap - Map of page_id to page object
   * @param {Array} sections - Array of sections to add orphaned pages to
   */
  processOrphanedPages(childPages, pageMap, sections) {
    const orphanedPages = childPages.filter(child => !pageMap.has(child.parent_page_id));
    
    if (orphanedPages.length > 0) {
      console.log(`[Settings ENHANCED] Processing ${orphanedPages.length} orphaned pages`);
      
      orphanedPages.forEach(orphanPage => {
        console.log(`[Settings ENHANCED] Found orphaned page: "${orphanPage.page_name}", treating as top-level`);
        
        const pageTitle = this.processPageTitle(orphanPage);
        const newSection = this.buildPageSection(orphanPage, pageTitle);
        
        sections.push(newSection);
        console.log(`[Settings ENHANCED] ✅ Added orphaned page "${orphanPage.page_name}" as top-level section`);
      });
    }
  }

  /**
   * Process links for a section
   * @param {Array} links - Array of link URLs
   * @returns {Array} Processed links with titles
   * @private
   */
  processLinks(links) {
    if (!Array.isArray(links)) {
      return [];
    }

    const processed = links.map((url) => {
      const parts = url.split("/");
      const pageName = parts[parts.length - 1].replace(".html", "");
      let title = pageName
        .split("-")
        .slice(1)
        .join(" ")
        .replace(/([A-Z])/g, " $1")
        .trim();

      // Specific overrides
      if (pageName === '00165-ui-settings') {
        title = 'Pages';
      } else if (pageName === '00884-1-director-finance') {
        title = 'Director Finance';
      } else if (pageName === '00885-director-hse') {
        title = 'Director HSE';
      } else if (pageName === 'sector-management') {
        title = 'Sector management';
      } else if (pageName === '0200-all-documents') {
        title = 'Document control';
      }

      return {
        url,
        title: title.charAt(0).toUpperCase() + title.slice(1),
        type: url.includes("team-chat") ? "chat" : "document",
        visible: true,
      };
    });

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
      return active.map(s => s.sector_name);
    }
    return active?.sector_name || null;
  }

  getSectorRangeStart(sectorName) {
    const sector = sectorConfig.getAllSectors().find(s => s.sector_name === sectorName);
    return sector ? sector.page_number_prefix_start : null;
  }

  initializeDefaultSettings() {
    console.log("🔄 [Settings ENHANCED] Initializing Default Settings");
    try {
      if (this.settings.size > 0) {
        return;
      }

      for (const setting of defaultMockSettings) {
        setting.is_visible = true;
        this.settings.set(setting.option_id.toString(), setting);
      }
      console.log("✅ [Settings ENHANCED] Default settings loaded:", this.settings.size);
    } catch (error) {
      console.error("❌ [Settings ENHANCED] Error initializing default settings:", error);
      throw error;
    }
  }

  async initialize() {
    console.log("🚀 [Settings ENHANCED] Starting UI Settings Initialization");

    if (this.initialized) {
      console.log("⏭️ [Settings ENHANCED] Already initialized");
      return;
    }

    try {
      if (!this.sectionMappings) {
        this.sectionMappings = sectionMappings;
      }

      if (!this.sectionMappings) {
        throw new Error("Failed to load section mappings");
      }

      await this.fetchPagesFromDatabase();
      await this.loadSettings();

      this.initialized = true;
      console.log("✨ [Settings ENHANCED] Initialization complete");
    } catch (error) {
      console.error("❌ [Settings ENHANCED] Error during initialization:", error);
      this.initializeDefaultSettings();
    }
  }

  async loadSettings() {
    console.log("🔄 [Settings ENHANCED] Starting loadSettings");

    if (this.isLoading) {
      return this.settings;
    }

    try {
      this.isLoading = true;

      const storedSettings = localStorage.getItem(this.localStorageKey);
      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings);
        this.settings = new Map(Object.entries(parsedSettings));
        console.log("✅ [Settings ENHANCED] Settings loaded from localStorage:", this.settings.size);
      } else {
        this.initializeDefaultSettings();
        this.saveSettings();
      }

      return this.settings;
    } catch (error) {
      console.error("❌ [Settings ENHANCED] Error loading settings:", error);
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
      localStorage.setItem(this.localStorageKey, JSON.stringify(settingsObject));
      console.log("✅ [Settings ENHANCED] Settings saved successfully.");
    } catch (error) {
      console.error("❌ [Settings ENHANCED] Error saving settings:", error);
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
      console.error("❌ [Settings ENHANCED] Error updating setting:", error);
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
      console.error(`❌ [Settings ENHANCED] Error deleting setting ${optionId}:`, error);
      return false;
    } finally {
      this.isLoading = false;
    }
  }

  isVisible(optionId) {
    const setting = this.settings.get(optionId.toString());
    return setting ? setting.is_visible : true;
  }

  async applySettings() {
    console.log("🔄 [Settings ENHANCED] Applying All Settings");

    if (!this.initialized) {
      console.warn("⚠️ [Settings ENHANCED] Cannot apply settings before initialization");
      return;
    }

    if (this.settingsApplied) {
      return;
    }

    this.settingsApplied = true;
    console.log("✨ [Settings ENHANCED] All settings applied conceptually.");
  }

  isParentVisible(element) {
    console.warn("⚠️ [Settings ENHANCED] isParentVisible called, but direct DOM manipulation is disabled.");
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
      console.error("❌ [Settings ENHANCED] Error checking parent visibility:", error);
      return false; 
    }
  }

  getSettings() {
    return this.settings;
  }
}

// Export a singleton instance
const instanceEnhanced = new UIDisplaySettingsManagerEnhanced();
console.log("✨ UI Display Settings Manager (ENHANCED) singleton created");
export default instanceEnhanced;
