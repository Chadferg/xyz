// client/src/common/js/config/0200-sector-config.js

/**
 * Manages active sectors and their properties, including fetching data from the backend.
 */
class SectorConfig {
    constructor() {
        this.activeSector = null;
        this.sectors = [];
        this.isInitialized = false; // Indicates if any initialization (API or default) has occurred
        this.isApiInitialized = false; // Indicates if API initialization was successful
    }

    /**
     * Initializes the sector configuration by fetching data from the backend.
     * This should be called on application startup to ensure sector data is globally available.
     * @returns {Promise<void>}
     */
    async initialize() {
        if (this.isApiInitialized) {
            console.log("SectorConfig API already initialized, skipping re-initialization.");
            return;
        }
        try {
            // Fetch sectors from the backend API
            console.log("Fetching sectors from API...");
            const response = await fetch('/api/sectors');
            
            if (!response.ok) {
                throw new Error(`Failed to fetch sectors: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log("[SectorConfig] API data:", data);
            this.sectors = data.sectors || []; // Always overwrite with API data

            // If no sectors found in database, use fallback data with correct UUIDs
            if (this.sectors.length === 0) {
                console.warn("No sectors found in database via API. Using fallback sector data.");
                this.sectors = [
                    {
                        sector_id: '02477804-5d5b-416f-9068-33db504807b9',
                        sector_name: 'Shared',
                        is_active: true,
                        page_number_prefix_start: 0,
                        page_number_prefix_end: 199
                    },
                    {
                        sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
                        sector_name: 'Engineering Procurement Construction Management',
                        is_active: true,
                        page_number_prefix_start: 200,
                        page_number_prefix_end: 9999
                    },
                    {
                        sector_id: '1bf36038-31d9-4fe9-87c7-03a9843acc9a',
                        sector_name: 'Engineering Procurement Construction',
                        is_active: true,
                        page_number_prefix_start: 10000,
                        page_number_prefix_end: 19999
                    },
                    {
                        sector_id: '8965e2e0-47b3-47c4-b6a4-1157508430e1',
                        sector_name: 'Contractor',
                        is_active: true,
                        page_number_prefix_start: 20000,
                        page_number_prefix_end: 29999
                    },
                    {
                        sector_id: '02477804-5d5b-416f-9068-33db504807b8',
                        sector_name: 'Judicial',
                        is_active: true,
                        page_number_prefix_start: 30000,
                        page_number_prefix_end: 39999
                    }
                ];
            }

            // Load last active sector from localStorage or default to ALL sectors
            const lastActiveSectorNames = this.getLastActiveSectorFromStorage();
            
            if (lastActiveSectorNames && lastActiveSectorNames.length > 0) {
                // Use saved sectors if they exist
                const savedSectors = this.sectors.filter(s => lastActiveSectorNames.includes(s.sector_name));
                this.activeSector = savedSectors.length > 0 ? savedSectors : this.sectors; // All sectors if saved ones not found
            } else {
                // No saved preference - default to ALL sectors
                this.activeSector = this.sectors;
            }
            
            this.isApiInitialized = true;
            console.log("SectorConfig API initialized:", this.sectors);
            console.log("Active sector set to:", this.activeSector[0]?.sector_name);
        } catch (error) {
            console.error("Error initializing SectorConfig from API:", error);
            console.warn("Failed to load sector data from API. Using fallback sector data with correct UUIDs.");
            
            // Use fallback data with correct UUIDs from CSV
            this.sectors = [
                {
                    sector_id: '02477804-5d5b-416f-9068-33db504807b9',
                    sector_name: 'Shared',
                    is_active: true,
                    page_number_prefix_start: 0,
                    page_number_prefix_end: 199
                },
                {
                    sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
                    sector_name: 'Engineering Procurement Construction Management',
                    is_active: true,
                    page_number_prefix_start: 200,
                    page_number_prefix_end: 9999
                },
                {
                    sector_id: '1bf36038-31d9-4fe9-87c7-03a9843acc9a',
                    sector_name: 'Engineering Procurement Construction',
                    is_active: true,
                    page_number_prefix_start: 10000,
                    page_number_prefix_end: 19999
                },
                {
                    sector_id: '8965e2e0-47b3-47c4-b6a4-1157508430e1',
                    sector_name: 'Contractor',
                    is_active: true,
                    page_number_prefix_start: 20000,
                    page_number_prefix_end: 29999
                },
                {
                    sector_id: '02477804-5d5b-416f-9068-33db504807b8',
                    sector_name: 'Judicial',
                    is_active: true,
                    page_number_prefix_start: 30000,
                    page_number_prefix_end: 39999
                }
            ];
            
            // Set default active sector to EPCM
            const epcmSector = this.sectors.find(s => s.sector_name === 'Engineering Procurement Construction Management');
            this.activeSector = epcmSector ? [epcmSector] : [this.sectors[0]];
            
            this.isApiInitialized = true;
            console.log("SectorConfig initialized with fallback data");
        }
    }

    /**
     * Gets the currently active sector(s).
     * @returns {Array<object>} An array of active sector objects.
     */
    getActiveSector() {
        return this.activeSector;
    }

    /**
     * Sets the active sector(s).
     * @param {string|Array<string>} sectorNames The name(s) of the sector(s) to set as active.
     * @returns {boolean} True if at least one sector was found and set, false otherwise.
     */
    setActiveSector(sectorNames) {
        const namesToActivate = Array.isArray(sectorNames) ? sectorNames : [sectorNames];
        const newActiveSectors = this.sectors.filter(s => namesToActivate.includes(s.sector_name));

        if (newActiveSectors.length > 0) {
            this.activeSector = newActiveSectors; // Store as an array for multi-select
            this.saveActiveSectorToStorage(namesToActivate); // Persist to localStorage
            console.log(`Active sectors set to: ${namesToActivate.join(', ')}`);
            
            // Trigger event for components to react to sector change
            window.dispatchEvent(new CustomEvent('sectorChanged', { 
                detail: { activeSectors: newActiveSectors } 
            }));
            
            return true;
        }
        console.warn(`No sectors found for names: ${namesToActivate.join(', ')}.`);
        this.activeSector = []; // Clear active sectors if none found
        return false;
    }

    /**
     * Gets all available sectors.
     * @returns {Array<object>} An array of sector objects.
     */
    getAllSectors() {
        return this.sectors;
    }

    /**
     * Filters pages based on the active sector(s)'s page number prefix range.
     * @param {Array<object>} allPages An array of all page configurations.
     * @returns {Array<object>} Filtered pages for the active sector(s).
     */
    filterPagesByActiveSector(allPages) {
        if (!this.activeSector || this.activeSector.length === 0) {
            console.warn("No active sector(s) set, returning all pages.");
            return allPages;
        }

        const activePrefixRanges = this.activeSector.map(sector => ({
            start: sector.page_number_prefix_start,
            end: sector.page_number_prefix_end
        }));

        return allPages.filter(page => {
            const pagePrefix = parseInt(page.id || page.prefix); // Adjust based on actual page object structure
            return activePrefixRanges.some(range => 
                pagePrefix >= range.start && pagePrefix <= range.end
            );
        });
    }

    /**
     * Saves active sector names to localStorage
     * @param {Array<string>} sectorNames Array of sector names to save
     * @private
     */
    saveActiveSectorToStorage(sectorNames) {
        try {
            localStorage.setItem('lastActiveSectors', JSON.stringify(sectorNames));
        } catch (error) {
            console.warn('Failed to save active sectors to localStorage:', error);
        }
    }

    /**
     * Gets last active sector names from localStorage
     * @returns {Array<string>|null} Array of sector names or null if not found
     * @private
     */
    getLastActiveSectorFromStorage() {
        try {
            const stored = localStorage.getItem('lastActiveSectors');
            return stored ? JSON.parse(stored) : null;
        } catch (error) {
            console.warn('Failed to load active sectors from localStorage:', error);
            return null;
        }
    }
}

const sectorConfig = new SectorConfig();
export default sectorConfig;
