// client/src/common/js/config/00200-organisation-config.js
/**
 * Manages active organisations for page allocation and accordion display.
 * This is separate from organization-config.js which handles companies for user management.
 */

class OrganisationConfig {
    constructor() {
        this.activeOrganisation = null;
        this.organisations = [];
        this.isInitialized = false;
    }

    /**
     * Initializes the organisation configuration by fetching data from the backend.
     * @returns {Promise<void>}
     */
    async initialize(force = false) {
        if (this.isInitialized && !force) {
            console.log("OrganisationConfig already initialized, skipping re-initialization. Use force=true to re-initialize.");
            return;
        }

        try {
            console.log("Fetching organisations from API...");
            const response = await fetch('/api/organisations');
            
            if (!response.ok) {
                throw new Error(`Failed to fetch organisations: ${response.status} ${response.statusText}`);
            }

            const apiData = await response.json();
            console.log("[OrganisationConfig] API data:", apiData);

            const organisationsData = apiData.data || [];

            // Map API organisations to organisation structure
            this.organisations = organisationsData.map(org => ({
                organisation_id: org.id,
                organisation_name: org.name,
                is_active: org.is_active !== false, // Default to true if not specified
                sector_id: org.sector_id,
                is_template: org.is_template || false
            }));

            // Remove duplicates
            this.organisations = this.organisations.filter((org, index, self) => 
                index === self.findIndex(t => t.organisation_name === org.organisation_name)
            );

            // Load last active organisation from localStorage or default to ALL organisations
            const lastActiveOrgName = this.getLastActiveOrganisationFromStorage();
            
            if (lastActiveOrgName) {
                const tempActiveOrg = this.organisations.find(org => org.organisation_name === lastActiveOrgName);
                this.activeOrganisation = tempActiveOrg ? [tempActiveOrg] : this.organisations; // All organisations if saved one not found
            } else {
                // No saved preference - default to ALL organisations
                this.activeOrganisation = this.organisations;
            }

            this.isInitialized = true;
            console.log("OrganisationConfig initialized from API:", this.organisations);
            console.log("Active organisation set to:", this.activeOrganisation[0]?.organisation_name);

        } catch (error) {
            console.error("Error initializing OrganisationConfig from API:", error);
            console.log("Falling back to dummy data");

            // Fallback to dummy data if API fails
            this.organisations = [
                {
                    organisation_id: 'fd356354-a385-4e9d-9923-d002069af8d0',
                    organisation_name: 'Organisations - EPCM',
                    is_active: true,
                    sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
                    is_template: true
                },
                {
                    organisation_id: '8965e2e0-47b3-47c4-b6a4-1157508430e1',
                    organisation_name: 'Organisations - Contractors',
                    is_active: true,
                    sector_id: '8965e2e0-47b3-47c4-b6a4-1157508430e1',
                    is_template: true
                },
                {
                    organisation_id: '02477804-5d5b-416f-9068-33db504807b8',
                    organisation_name: 'Organisations - Judicial',
                    is_active: true,
                    sector_id: '02477804-5d5b-416f-9068-33db504807b8',
                    is_template: true
                },
                {
                    organisation_id: '08e53dd8-2a7f-470d-8d5f-9c97d24a53af',
                    organisation_name: 'Organisations - Shared',
                    is_active: true,
                    sector_id: '02477804-5d5b-416f-9068-33db504807b9',
                    is_template: true
                },
                {
                    organisation_id: '3cb504bb-0699-44a7-b0f3-6771e7efab3a',
                    organisation_name: 'Organisations - All',
                    is_active: true,
                    sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
                    is_template: true
                }
            ];

            // Load last active organisation from localStorage or default to 'Organisations - EPCM'
            const lastActiveOrgName = this.getLastActiveOrganisationFromStorage();
            let tempActiveOrg = null;

            if (lastActiveOrgName) {
                tempActiveOrg = this.organisations.find(org => org.organisation_name === lastActiveOrgName);
            }

            // Ensure activeOrganisation is always an array
            this.activeOrganisation = tempActiveOrg ? 
                [tempActiveOrg] : 
                [this.organisations.find(org => org.organisation_name === 'Organisations - EPCM') || this.organisations[0]].filter(Boolean);

            this.isInitialized = true;
            console.log("OrganisationConfig initialized with fallback data");
        }
    }

    /**
     * Gets the currently active organisation.
     * @returns {object|null} The active organisation object.
     */
    getActiveOrganisation() {
        return this.activeOrganisation;
    }

    /**
     * Sets the active organisation(s).
     * @param {string|Array<string>} organisationNames The name(s) of the organisation(s) to set as active.
     * @returns {boolean} True if at least one organisation was found and set, false otherwise.
     */
    setActiveOrganisation(organisationNames) {
        const namesToActivate = Array.isArray(organisationNames) ? organisationNames : [organisationNames];
        
        const newActiveOrganisations = this.organisations.filter(org => 
            namesToActivate.includes(org.organisation_name)
        );

        if (newActiveOrganisations.length > 0) {
            this.activeOrganisation = newActiveOrganisations; // Store as an array for multi-select
            this.saveActiveOrganisationToStorage(namesToActivate[0]); // Save first organisation name
            console.log(`Active organisation(s) set to: ${namesToActivate.join(', ')}`);

            // Trigger event for components to react to organisation change
            window.dispatchEvent(new CustomEvent('organisationChanged', {
                detail: { activeOrganisations: newActiveOrganisations }
            }));

            return true;
        }

        console.warn(`No organisations found for names: ${namesToActivate.join(', ')}.`);
        this.activeOrganisation = []; // Clear active organisations if none found
        return false;
    }

    /**
     * Gets all available organisations.
     * @returns {Array<object>} An array of organisation objects.
     */
    getAllOrganisations() {
        return this.organisations;
    }

    /**
     * Filters organisations by a given sector ID.
     * @param {string} sectorId The ID of the sector to filter by.
     * @returns {Array<object>} An array of organisations belonging to the specified sector.
     */
    getOrganisationsBySector(sectorId) {
        return this.organisations.filter(org => org.sector_id === sectorId);
    }

    /**
     * Saves active organisation name to localStorage
     * @param {string} organisationName Organisation name to save
     * @private
     */
    saveActiveOrganisationToStorage(organisationName) {
        try {
            localStorage.setItem('lastActiveOrganisation', organisationName);
        } catch (error) {
            console.warn('Failed to save active organisation to localStorage:', error);
        }
    }

    /**
     * Gets last active organisation name from localStorage
     * @returns {string|null} Organisation name or null if not found
     * @private
     */
    getLastActiveOrganisationFromStorage() {
        try {
            return localStorage.getItem('lastActiveOrganisation');
        } catch (error) {
            console.warn('Failed to load active organisation from localStorage:', error);
            return null;
        }
    }

    /**
     * Create a new organisation
     * @param {object} organisationData Organisation data to create
     * @returns {Promise<object>} Created organisation
     */
    async createOrganisation(organisationData) {
        try {
            const response = await fetch('/api/organisations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(organisationData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to create organisation');
            }

            const result = await response.json();
            
            // Refresh the organisations list
            await this.initialize(true);
            
            return result.organisation;
        } catch (error) {
            console.error('Error creating organisation:', error);
            throw error;
        }
    }

    /**
     * Update an organisation
     * @param {number} id Organisation ID
     * @param {object} updateData Data to update
     * @returns {Promise<object>} Updated organisation
     */
    async updateOrganisation(id, updateData) {
        try {
            const response = await fetch(`/api/organisations/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update organisation');
            }

            const result = await response.json();
            
            // Refresh the organisations list
            await this.initialize(true);
            
            return result.organisation;
        } catch (error) {
            console.error('Error updating organisation:', error);
            throw error;
        }
    }

    /**
     * Delete an organisation
     * @param {number} id Organisation ID
     * @returns {Promise<void>}
     */
    async deleteOrganisation(id) {
        try {
            const response = await fetch(`/api/organisations/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to delete organisation');
            }

            // Refresh the organisations list
            await this.initialize(true);
        } catch (error) {
            console.error('Error deleting organisation:', error);
            throw error;
        }
    }
}

const organisationConfig = new OrganisationConfig();

export default organisationConfig;
