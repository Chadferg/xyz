#!/bin/bash

# Fix Organisation to Organization Standardization Script
# This script standardizes all instances of "organisation" to "organization" throughout the codebase

echo "Starting organisation -> organization standardization..."

# Step 1: Rename files with "organisation" in their names
echo "Step 1: Renaming files..."

# Rename server files
if [ -f "server/src/controllers/organisations.js" ]; then
    mv "server/src/controllers/organisations.js" "server/src/controllers/organizations.js"
    echo "Renamed: server/src/controllers/organisations.js -> organizations.js"
fi

if [ -f "server/src/routes/organisations.js" ]; then
    mv "server/src/routes/organisations.js" "server/src/routes/organizations.js"
    echo "Renamed: server/src/routes/organisations.js -> organizations.js"
fi

# Rename SQL files
if [ -f "sql/add_organisation_sector_names.sql" ]; then
    mv "sql/add_organisation_sector_names.sql" "sql/add_organization_sector_names.sql"
    echo "Renamed: sql/add_organisation_sector_names.sql -> add_organization_sector_names.sql"
fi

if [ -f "sql/populate_organisation_sector_names.sql" ]; then
    mv "sql/populate_organisation_sector_names.sql" "sql/populate_organization_sector_names.sql"
    echo "Renamed: sql/populate_organisation_sector_names.sql -> populate_organization_sector_names.sql"
fi

if [ -f "sql/create-organisations-table.sql" ]; then
    mv "sql/create-organisations-table.sql" "sql/create-organizations-table.sql"
    echo "Renamed: sql/create-organisations-table.sql -> create-organizations-table.sql"
fi

if [ -f "rename-organisations-table.sql" ]; then
    mv "rename-organisations-table.sql" "rename-organizations-table.sql"
    echo "Renamed: rename-organisations-table.sql -> rename-organizations-table.sql"
fi

# Step 2: Update file contents - replace all variations of "organisation" with "organization"
echo "Step 2: Updating file contents..."

# Function to replace organisation variations in files
replace_in_files() {
    local pattern="$1"
    local replacement="$2"
    local file_pattern="$3"
    
    echo "Replacing '$pattern' with '$replacement' in $file_pattern files..."
    
    # Use find to locate files and sed to replace content
    find . -name "$file_pattern" -type f \
        -not -path "./backup_before_file_rename_*" \
        -not -path "./node_modules/*" \
        -not -path "./.git/*" \
        -not -path "./client/dist*" \
        -exec sed -i.bak "s/$pattern/$replacement/g" {} \;
    
    # Remove backup files created by sed
    find . -name "*.bak" -type f \
        -not -path "./backup_before_file_rename_*" \
        -not -path "./node_modules/*" \
        -not -path "./.git/*" \
        -exec rm {} \;
}

# Replace all variations of organisation with organization
replace_in_files "organisations" "organizations" "*.js"
replace_in_files "organisation" "organization" "*.js"
replace_in_files "Organisations" "Organizations" "*.js"
replace_in_files "Organisation" "Organization" "*.js"
replace_in_files "ORGANISATIONS" "ORGANIZATIONS" "*.js"
replace_in_files "ORGANISATION" "ORGANIZATION" "*.js"

# Also update SQL files
replace_in_files "organisations" "organizations" "*.sql"
replace_in_files "organisation" "organization" "*.sql"
replace_in_files "Organisations" "Organizations" "*.sql"
replace_in_files "Organisation" "Organization" "*.sql"
replace_in_files "ORGANISATIONS" "ORGANIZATIONS" "*.sql"
replace_in_files "ORGANISATION" "ORGANIZATION" "*.sql"

# Update markdown files
replace_in_files "organisations" "organizations" "*.md"
replace_in_files "organisation" "organization" "*.md"
replace_in_files "Organisations" "Organizations" "*.md"
replace_in_files "Organisation" "Organization" "*.md"

# Update shell scripts
replace_in_files "organisations" "organizations" "*.sh"
replace_in_files "organisation" "organization" "*.sh"
replace_in_files "Organisations" "Organizations" "*.sh"
replace_in_files "Organisation" "Organization" "*.sh"

# Step 3: Update import statements that reference the renamed files
echo "Step 3: Updating import statements..."

# Update imports in server files
find . -name "*.js" -type f \
    -not -path "./backup_before_file_rename_*" \
    -not -path "./node_modules/*" \
    -not -path "./.git/*" \
    -not -path "./client/dist*" \
    -exec sed -i.bak "s/from ['\"].*organisations['\"]$/from '..\/routes\/organizations.js'/g" {} \;

find . -name "*.js" -type f \
    -not -path "./backup_before_file_rename_*" \
    -not -path "./node_modules/*" \
    -not -path "./.git/*" \
    -not -path "./client/dist*" \
    -exec sed -i.bak "s/require(['\"].*organisations['\"])/require('..\/routes\/organizations.js')/g" {} \;

# Remove backup files
find . -name "*.bak" -type f \
    -not -path "./backup_before_file_rename_*" \
    -not -path "./node_modules/*" \
    -not -path "./.git/*" \
    -exec rm {} \;

echo "Step 4: Creating organization config file if missing..."

# Create the organization config file if it doesn't exist
if [ ! -f "client/src/common/js/config/00200-organization-config.js" ]; then
    echo "Creating missing organization config file..."
    cat > "client/src/common/js/config/00200-organization-config.js" << 'EOF'
/**
 * Organization Configuration Manager
 * Manages active organizations for page allocation and accordion display.
 */

import { getSupabase } from '../auth/00175-supabase-client.js';

class OrganizationConfig {
    constructor() {
        this.activeOrganization = null;
        this.organizations = [];
        this.isInitialized = false;
    }

    /**
     * Initialize the organization configuration
     * @returns {Promise<void>}
     */
    async initialize() {
        if (this.isInitialized) {
            console.log("OrganizationConfig already initialized");
            return;
        }

        try {
            console.log("Fetching organizations from API...");
            const response = await fetch('/api/organizations');

            if (!response.ok) {
                throw new Error(`Failed to fetch organizations: ${response.status} ${response.statusText}`);
            }

            const apiData = await response.json();
            const organizationsData = apiData.data || [];

            // Map API organizations to organization structure
            this.organizations = organizationsData.map(org => ({
                organization_id: org.id,
                organization_name: org.name,
                is_active: org.is_active !== false,
                sector_id: org.sector_id,
                is_template: org.is_template || false,
                created_at: org.created_at,
                updated_at: org.updated_at
            }));

            // Remove duplicates
            this.organizations = this.organizations.filter((org, index, self) =>
                index === self.findIndex(t => t.organization_name === org.organization_name)
            );

            // Load last active organization from localStorage or default to EPCM
            const lastActiveOrgName = this.getLastActiveOrganizationFromStorage();
            let tempActiveOrg = null;
            if (lastActiveOrgName) {
                tempActiveOrg = this.organizations.find(org => org.organization_name === lastActiveOrgName);
            }

            // Ensure activeOrganization is always an array, explicitly default to EPCM
            const epcmOrg = this.organizations.find(org => org.organization_name === 'Organizations - EPCM');
            this.activeOrganization = epcmOrg ? [epcmOrg] : [this.organizations[0]].filter(Boolean);
            this.saveActiveOrganizationToStorage('Organizations - EPCM'); // Force save EPCM as default

            this.isInitialized = true;
            console.log("OrganizationConfig initialized from API:", this.organizations);
            console.log("Active organization set to:", this.activeOrganization[0]?.organization_name);

        } catch (error) {
            console.error("Error initializing OrganizationConfig from API:", error);

            // Fallback to dummy data if API fails
            this.organizations = [
                {
                    organization_id: '1',
                    organization_name: 'Organizations - Shared',
                    is_active: true,
                    sector_id: '02477804-5d5b-416f-9068-33db504807b9',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                },
                {
                    organization_id: '2',
                    organization_name: 'Organizations - EPCM',
                    is_active: true,
                    sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                },
                {
                    organization_id: '3',
                    organization_name: 'Organizations - Contractors',
                    is_active: true,
                    sector_id: '8965e2e0-47b3-47c4-b6a4-1157508430e1',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                },
                {
                    organization_id: '4',
                    organization_name: 'Organizations - Judicial',
                    is_active: true,
                    sector_id: '02477804-5d5b-416f-9068-33db504807b8',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                },
                {
                    organization_id: '5',
                    organization_name: 'Organizations - All',
                    is_active: true,
                    sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
                    is_template: false,
                    created_at: '2025-06-29 03:32:59.265969',
                    updated_at: '2025-06-29 04:22:22.281012'
                }
            ];

            // Load last active organization from localStorage or default to 'Organizations - EPCM'
            const lastActiveOrgName = this.getLastActiveOrganizationFromStorage();
            let tempActiveOrg = null;
            if (lastActiveOrgName) {
                tempActiveOrg = this.organizations.find(org => org.organization_name === lastActiveOrgName);
            }
            // Ensure activeOrganization is always an array, explicitly default to EPCM
            const epcmOrg = this.organizations.find(org => org.organization_name === 'Organizations - EPCM');
            this.activeOrganization = epcmOrg ? [epcmOrg] : [this.organizations[0]].filter(Boolean);
            this.saveActiveOrganizationToStorage('Organizations - EPCM'); // Force save EPCM as default

            this.isInitialized = true;
            console.log("OrganizationConfig initialized with fallback data");
            console.log("Active organization set to:", this.activeOrganization[0]?.organization_name);
        }
    }

    /**
     * Get the currently active organization
     * @returns {Array} Array of active organization objects
     */
    getActiveOrganization() {
        return this.activeOrganization;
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
}

// Create and export singleton instance
const organizationConfig = new OrganizationConfig();

export default organizationConfig;
EOF
    echo "Created client/src/common/js/config/00200-organization-config.js"
fi

echo "Standardization complete!"
echo ""
echo "Summary of changes:"
echo "- Renamed files with 'organisation' to 'organization'"
echo "- Updated all content references from 'organisation' to 'organization'"
echo "- Updated import statements"
echo "- Created organization config file if missing"
echo ""
echo "Please review the changes and test the application."
