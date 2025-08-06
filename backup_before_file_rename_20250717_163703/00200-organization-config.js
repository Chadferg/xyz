// client/src/common/js/config/0200-organization-config.js

/**
 * Manages active organizations and their properties, including fetching data from the backend.
 */
class OrganizationConfig {
    constructor() {
        this.activeOrganization = null;
        this.organizations = [];
        this.isInitialized = false;
    }

    /**
     * Initializes the organization configuration by fetching data from the backend.
     * @returns {Promise<void>}
     */
    async initialize(force = false) {
        if (this.isInitialized && !force) {
            console.log("OrganizationConfig already initialized, skipping re-initialization. Use force=true to re-initialize.");
            return;
        }
        try {
            console.log("Fetching organizations from API...");
            // Get both organizations and active organization in parallel
            const [orgsResponse, activeOrgResponse] = await Promise.all([
                fetch('/api/organisations'),
                fetch('/api/organisations/active')
            ]);
            
            // Handle organizations response
            if (!orgsResponse.ok) {
                throw new Error(`Failed to fetch organizations: ${orgsResponse.status} ${orgsResponse.statusText}`);
            }
            
            const apiData = await orgsResponse.json();
            console.log("[OrganizationConfig] Raw API data:", JSON.stringify(apiData, null, 2)); // Log raw API data as string
            const organisationsData = apiData.data || [];
            console.log("[OrganizationConfig] Extracted organisationsData:", JSON.stringify(organisationsData, null, 2)); // Log extracted data as string
            
            // Map API organisations to organization structure
            this.organizations = organisationsData.map(org => {
                const mappedOrg = {
                    organization_id: org.id.toString(),
                    organization_name: org.name,
                    is_active: org.is_active !== false, // Default to true if not specified
                    sector_id: org.sector_id,
                    is_template: org.is_template || false,
                    created_at: org.created_at,
                    updated_at: org.updated_at
                };
                console.log("[OrganizationConfig] Mapped organization:", JSON.stringify(mappedOrg, null, 2)); // Log each mapped organization as string
                return mappedOrg;
            });

            this.organizations = this.organizations.filter((org, index, self) => 
                index === self.findIndex(t => t.organization_name === org.organization_name)
            );
            console.log("[OrganizationConfig] Final organizations array after deduplication:", JSON.stringify(this.organizations.map(o => o.organization_name), null, 2));
            
            // Load last active organization from server or localStorage
            const lastActiveOrgName = await this.getLastActiveOrganizationFromStorage();
            // If no active org from server, check if we got one from the activeOrgResponse
            if (!lastActiveOrgName && activeOrgResponse.ok) {
                const activeOrgData = await activeOrgResponse.json();
                if (activeOrgData.organizationName) {
                    lastActiveOrgName = activeOrgData.organizationName;
                }
            }
            let tempActiveOrg = null;
            if (lastActiveOrgName) {
                tempActiveOrg = this.organizations.find(org => org.organization_name === lastActiveOrgName);
            }
            // Ensure activeOrganization is always an array
            this.activeOrganization = tempActiveOrg ? [tempActiveOrg] : [this.organizations.find(org => org.organization_name === 'Organisations - Shared') || this.organizations[0]].filter(Boolean);
            
            this.isInitialized = true;
            console.log("OrganizationConfig initialized from API:", JSON.stringify(this.organizations.map(o => o.organization_name), null, 2));
            console.log("Active organization set to:", this.activeOrganization[0]?.organization_name);
        } catch (error) {
            console.error("Error initializing OrganizationConfig from API:", error.message, error);
            console.log("Falling back to dummy data due to API fetch error.");
            
            // Fallback to dummy data if API fails
            this.organizations = [
                {
                    organization_id: '1',
                    organization_name: 'Organisations - Shared',
                    is_active: true,
                    sector_id: '02477804-5d5b-416f-9068-33db504807b9',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                },
                {
                    organization_id: '2',
                    organization_name: 'Organisations - EPCM',
                    is_active: true,
                    sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                },
                {
                    organization_id: '3',
                    organization_name: 'Organisations - Contractors',
                    is_active: true,
                    sector_id: '8965e2e0-47b3-47c4-b6a4-1157508430e1',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                },
                {
                    organization_id: '4',
                    organization_name: 'Organisations - Judicial',
                    is_active: true,
                    sector_id: '02477804-5d5b-416f-9068-33db504807b8',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                },
                {
                    organization_id: '5',
                    organization_name: 'Organisations - All',
                    is_active: true,
                    sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                }
            ];
            // Load last active organization from localStorage or default to 'Organisations - Shared'
            const lastActiveOrgName = this.getLastActiveOrganizationFromStorage();
            let tempActiveOrg = null;
            if (lastActiveOrgName) {
                tempActiveOrg = this.organizations.find(org => org.organization_name === lastActiveOrgName);
            }
            // Ensure activeOrganization is always an array
            this.activeOrganization = tempActiveOrg ? [tempActiveOrg] : [this.organizations.find(org => org.organization_name === 'Organisations - Shared') || this.organizations[0]].filter(Boolean);
            
            this.isInitialized = true;
            console.log("OrganizationConfig initialized with fallback data");
        }
    }

    /**
     * Gets the currently active organization.
     * @returns {object|null} The active organization object.
     */
    getActiveOrganization() {
        return this.activeOrganization;
    }

    /**
     * Sets the active organization(s).
     * @param {string|Array<string>} organizationNames The name(s) of the organization(s) to set as active.
     * @returns {boolean} True if at least one organization was found and set, false otherwise.
     */
    setActiveOrganization(organizationNames) {
        const namesToActivate = Array.isArray(organizationNames) ? organizationNames : [organizationNames];
        const newActiveOrganizations = this.organizations.filter(org => namesToActivate.includes(org.organization_name));

        if (newActiveOrganizations.length > 0) {
            this.activeOrganization = newActiveOrganizations; // Store as an array for multi-select
            this.saveActiveOrganizationToStorage(namesToActivate[0]); // Save first organization name
            console.log(`Active organization(s) set to: ${namesToActivate.join(', ')}`);
            
            // Trigger event for components to react to organization change
            window.dispatchEvent(new CustomEvent('organizationChanged', { 
                detail: { activeOrganizations: newActiveOrganizations } 
            }));
            
            return true;
        }
        console.warn(`No organizations found for names: ${namesToActivate.join(', ')}.`);
        this.activeOrganization = []; // Clear active organizations if none found
        return false;
    }

    /**
     * Gets all available organizations.
     * @returns {Array<object>} An array of organization objects.
     */
    getAllOrganizations() {
        return this.organizations;
    }

    /**
     * Filters organizations by a given sector ID.
     * @param {string} sectorId The ID of the sector to filter by.
     * @returns {Array<object>} An array of organizations belonging to the specified sector.
     */
    getOrganizationsBySector(sectorId) {
        return this.organizations.filter(org => org.sector_id === sectorId);
    }

    /**
     * TODO: Organization-specific content customization
     * 
     * Future implementation should:
     * 1. Fetch organization-specific page content from API
     * 2. Handle content variations (text, images, links, configurations)
     * 3. Provide fallback to default content
     * 4. Cache results for performance
     * 5. Support organization-specific branding and policies
     * 
     * This will enable:
     * - Custom branding per organization
     * - Organization-specific procedures/policies  
     * - Tailored content based on organization type
     * - Dynamic content personalization
     * 
     * Method signature when implemented:
     * async getPageContentForOrganization(pageId, organizationId) {
     *   // Implementation will go here
     * }
     */

    /**
     * Saves active organization name to localStorage
     * @param {string} organizationName Organization name to save
     * @private
     */
    async saveActiveOrganizationToStorage(organizationName) {
        // Save to localStorage as the sole persistence mechanism
        localStorage.setItem('lastActiveOrganization', organizationName);
        console.log('Saved active organization to localStorage:', organizationName);
    }

    /**
     * Gets last active organization name
     * @returns {Promise<string|null>} Organization name or null if not found
     * @private
     */
    async getLastActiveOrganizationFromStorage() {
        // Get directly from localStorage
        return localStorage.getItem('lastActiveOrganization');
    }
}

const organizationConfig = new OrganizationConfig();
export default organizationConfig;
