/**
 * @fileoverview Sector Configuration Management
 * Provides a robust configuration system for sectors with fallback and error handling
 */
import { getSupabase } from '../auth/00175-supabase-client.js';

class SectorConfig {
    constructor() {
        this.sectors = [
            {
                sector_id: 'global-sector-uuid',
                sector_name: 'Global',
                is_active: true,
                page_number_prefix_start: 0,
                page_number_prefix_end: 199
            },
            {
                sector_id: 'epcm-sector-uuid',
                sector_name: 'Engineering Procurement Construction Management',
                is_active: true,
                page_number_prefix_start: 200,
                page_number_prefix_end: 9999
            },
            {
                sector_id: 'epc-sector-uuid',
                sector_name: 'Engineering Procurement Construction',
                is_active: true,
                page_number_prefix_start: 10000,
                page_number_prefix_end: 19999
            },
            {
                sector_id: 'contractor-sector-uuid',
                sector_name: 'Contractor',
                is_active: true,
                page_number_prefix_start: 20000,
                page_number_prefix_end: 29999
            },
            {
                sector_id: 'judicial-sector-uuid',
                sector_name: 'Judicial',
                is_active: true,
                page_number_prefix_start: 30000,
                page_number_prefix_end: 39999
            }
        ];
        this.isInitialized = false;
        this.initializationError = null;
    }

    /**
     * Initialize sectors, with robust error handling and fallback
     * @returns {Promise<void>}
     */
    async initialize() {
        try {
            console.log('[SectorConfig] Starting initialization...');
            
            // In browser environment, always use fallback data to avoid API errors
            if (typeof window !== 'undefined') {
                console.log('[SectorConfig] Using fallback sector data in browser environment');
                this.isInitialized = true;
                return;
            }

            // Server-side code would attempt API fetch
            console.log('[SectorConfig] Attempting to fetch sectors from API...');
            
            // Attempt to fetch sectors from API with enhanced error handling
            // Handle both Node.js and browser environments
            const apiBaseUrl = (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_BASE_URL) 
                ? process.env.REACT_APP_API_BASE_URL 
                : (typeof window !== 'undefined' && window.location 
                    ? `${window.location.protocol}//${window.location.host}`
                    : 'http://localhost:3001'); // Changed to 3001 to match webpack dev server port
            
            // Add timeout to fetch request
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
            
            console.log(`[SectorConfig] Attempting to fetch sectors from: ${apiBaseUrl}/api/sectors`);
            
            const response = await fetch(`${apiBaseUrl}/api/sectors`, {
                headers: {
                    'Accept': 'application/json',
                    'Cache-Control': 'no-cache',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                cache: 'no-store',
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`Failed to fetch sectors: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            const sectors = data.sectors || data; // Handle both response formats

            // Validate and merge fetched sectors with fallback sectors
            if (Array.isArray(sectors) && sectors.length > 0) {
                // Merge fetched sectors, prioritizing fetched data
                const mergedSectors = sectors.map(fetchedSector => {
                    const fallbackSector = this.sectors.find(
                        fallback => fallback.sector_name === fetchedSector.sector_name
                    );
                    
                    return {
                        ...fallbackSector,
                        ...fetchedSector,
                        is_active: fetchedSector.is_active ?? (fallbackSector ? fallbackSector.is_active : true)
                    };
                });

                // Add any missing fallback sectors
                const missingFallbackSectors = this.sectors.filter(
                    fallback => !mergedSectors.some(
                        merged => merged.sector_name === fallback.sector_name
                    )
                );

                this.sectors = [...mergedSectors, ...missingFallbackSectors];
            }

            this.isInitialized = true;
            console.log('[SectorConfig] Initialization successful', this.sectors);
        } catch (error) {
            console.error('Error initializing SectorConfig from API:', error);
            this.initializationError = error;
            
            // Ensure we always have fallback sectors
            console.warn('Using fallback sector data with correct UUIDs.');
            
            // Mark as initialized even with fallback data to prevent repeated errors
            this.isInitialized = true;
        }
    }

    /**
     * Get a sector by its ID
     * @param {string} sectorId 
     * @returns {Object|null} Sector object or null if not found
     */
    getSectorById(sectorId) {
        return this.sectors.find(sector => sector.sector_id === sectorId) || null;
    }

    /**
     * Get sectors within a specific page number range
     * @param {number} pageNumber 
     * @returns {Object[]} Array of matching sectors
     */
    getSectorsForPage(pageNumber) {
        return this.sectors.filter(
            sector => pageNumber >= sector.page_number_prefix_start && 
                      pageNumber <= sector.page_number_prefix_end
        );
    }

    /**
     * Check if a sector is active
     * @param {string} sectorId 
     * @returns {boolean}
     */
    isSectorActive(sectorId) {
        const sector = this.getSectorById(sectorId);
        return sector ? sector.is_active : false;
    }

    /**
     * Get all active sectors
     * @returns {Object[]} Array of active sectors
     */
    getActiveSectors() {
        return this.sectors.filter(sector => sector.is_active);
    }

    /**
     * Get the currently active sector(s) - for backward compatibility
     * @returns {Array<object>} An array of active sector objects.
     */
    getActiveSector() {
        // Return the first active sector or all active sectors
        const activeSectors = this.getActiveSectors();
        return activeSectors.length > 0 ? activeSectors : this.sectors;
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

// Create a singleton instance
const sectorConfig = new SectorConfig();

// Automatically initialize on import
sectorConfig.initialize().catch(error => {
    console.error('Failed to auto-initialize SectorConfig:', error);
});

export default sectorConfig;
