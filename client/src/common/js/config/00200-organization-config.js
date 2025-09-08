/**
 * @fileoverview Organization Configuration Management
 * Provides a robust configuration system for organizations with fallback and error handling
 */
import { getSupabase } from '../auth/00175-supabase-client.js';
import sectorConfig from './00200-sector-config.js';

class OrganizationConfig {
    constructor() {
        this.organizations = [
            {
                organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
                organization_name: 'Organizations - EPCM',
                is_active: true,
                is_template: false,
                sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
            },
            {
                organization_id: '02477804-5d5b-416f-9068-33db504807b8',
                organization_name: 'Organizations - Judicial',
                is_active: true,
                is_template: false,
                sector_id: '02477804-5d5b-416f-9068-33db504807b8'
            }
        ];
        this.isInitialized = false;
        this.initializationError = null;
    }

    /**
     * Initialize organizations, with robust error handling and fallback
     * @returns {Promise<void>}
     */
    async initialize() {
        try {
            console.log('[OrganizationConfig] Starting initialization...');
            
            // Attempt to fetch organizations from API with enhanced error handling
            const apiBaseUrl = (typeof window !== 'undefined' && window.location)
                ? `${window.location.protocol}//${window.location.host}`
                : 'http://localhost:3060';
                
            let organizations = [];
            try {
                const response = await fetch(`${apiBaseUrl}/api/organizations`, {
                    headers: {
                        'Accept': 'application/json',
                        'Cache-Control': 'no-cache',
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    cache: 'no-store'
                });

                if (!response.ok) {
                    throw new Error(`Failed to fetch organizations: ${response.status} ${response.statusText}`);
                }

                const result = await response.json();
                organizations = result.organizations || [];
                console.log('[OrganizationConfig] Fetched organizations from API:', organizations);
            } catch (fetchError) {
                console.warn('Failed to fetch organizations from API, using fallback data only:', fetchError);
                // Continue with empty organizations array, will use fallback data
            }

            // Validate and merge fetched organizations with fallback organizations
            if (Array.isArray(organizations) && organizations.length > 0) {
                // Merge fetched organizations, prioritizing fetched data
                const mergedOrganizations = organizations.map(fetchedOrg => {
                    const fallbackOrg = this.organizations.find(
                        fallback => fallback.organization_name === fetchedOrg.organization_name
                    );
                    
                    return {
                        ...fallbackOrg,
                        ...fetchedOrg,
                        is_active: fetchedOrg.is_active ?? fallbackOrg.is_active,
                        is_template: fetchedOrg.is_template ?? fallbackOrg.is_template
                    };
                });

                // Add any missing fallback organizations
                const missingFallbackOrgs = this.organizations.filter(
                    fallback => !mergedOrganizations.some(
                        merged => merged.organization_name === fallback.organization_name
                    )
                );

                this.organizations = [...mergedOrganizations, ...missingFallbackOrgs];
            }

            this.isInitialized = true;
            console.log('[OrganizationConfig] Initialization successful', this.organizations);
        } catch (error) {
            console.error('Error initializing OrganizationConfig from API:', error);
            this.initializationError = error;
            
            // Ensure we always have fallback organizations
            console.warn('Using fallback organization data with correct UUIDs.');
        }
    }

    /**
     * Get an organization by its ID
     * @param {string} organizationId 
     * @returns {Object|null} Organization object or null if not found
     */
    getOrganizationById(organizationId) {
        return this.organizations.find(org => org.organization_id === organizationId) || null;
    }

    /**
     * Get organizations for a specific sector
     * @param {string} sectorId 
     * @returns {Object[]} Array of matching organizations
     */
    getOrganizationsForSector(sectorId) {
        return this.organizations.filter(org => org.sector_id === sectorId);
    }

    /**
     * Check if an organization is active
     * @param {string} organizationId 
     * @returns {boolean}
     */
    isOrganizationActive(organizationId) {
        const org = this.getOrganizationById(organizationId);
        return org ? org.is_active : false;
    }

    /**
     * Get all active organizations
     * @returns {Object[]} Array of active organizations
     */
    getActiveOrganizations() {
        return this.organizations.filter(org => org.is_active);
    }

    /**
     * Get the currently active organization - for backward compatibility
     * @returns {Array} Array of active organization objects
     */
    getActiveOrganization() {
        // Return the first active organization or all active organizations
        const activeOrganizations = this.getActiveOrganizations();
        return activeOrganizations.length > 0 ? activeOrganizations : this.organizations;
    }

    /**
     * Set the active organization
     * @param {string|Array<string>} organizationNames The name(s) of the organization(s) to set as active
     * @returns {boolean} True if at least one organization was found and set, false otherwise
     */
    setActiveOrganization(organizationNames) {
        const namesToActivate = Array.isArray(organizationNames) ? organizationNames : [organizationNames];

        const newActiveOrganizations = this.organizations.filter(org =>
            namesToActivate.includes(org.organization_name)
        );

        if (newActiveOrganizations.length > 0) {
            this.activeOrganization = newActiveOrganizations;
            this.saveActiveOrganizationToStorage(namesToActivate[0]);
            console.log(`Active organization(s) set to: ${namesToActivate.join(', ')}`);

            // Trigger event for components to react to organization change
            window.dispatchEvent(new CustomEvent('organizationChanged', {
                detail: { activeOrganizations: newActiveOrganizations }
            }));

            return true;
        }

        console.warn(`No organizations found for names: ${namesToActivate.join(', ')}.`);
        this.activeOrganization = [];
        return false;
    }

    /**
     * Get all available organizations
     * @returns {Array<object>} An array of organization objects
     */
    getAllOrganizations() {
        return this.organizations;
    }

    /**
     * Save active organization name to localStorage
     * @param {string} organizationName Organization name to save
     * @private
     */
    saveActiveOrganizationToStorage(organizationName) {
        try {
            localStorage.setItem('lastActiveOrganization', organizationName);
        } catch (error) {
            console.warn('Failed to save active organization to localStorage:', error);
        }
    }

    /**
     * Get last active organization name from localStorage
     * @returns {string|null} Organization name or null if not found
     * @private
     */
    getLastActiveOrganizationFromStorage() {
        try {
            return localStorage.getItem('lastActiveOrganization');
        } catch (error) {
            console.warn('Failed to load active organization from localStorage:', error);
            return null;
        }
    }

    /**
     * Get template organizations
     * @returns {Object[]} Array of template organizations
     */
    getTemplateOrganizations() {
        return this.organizations.filter(org => org.is_template);
    }
}

// Create a singleton instance
const organizationConfig = new OrganizationConfig();

// Automatically initialize on import
organizationConfig.initialize().catch(error => {
    console.error('Failed to auto-initialize OrganizationConfig:', error);
});

export default organizationConfig;
