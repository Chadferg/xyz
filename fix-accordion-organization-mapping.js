// Fix for accordion organization mapping issue
// The problem: API returns sector_name but code expects organization_name

const fs = require('fs');
const path = require('path');

console.log('=== FIXING ACCORDION ORGANIZATION MAPPING ===');

// 1. Update organization config to properly map API data
const orgConfigPath = 'client/src/common/js/config/00200-organization-config.js';
const orgConfigContent = fs.readFileSync(orgConfigPath, 'utf8');

// Add mapping logic to convert sector_name to organization_name
const updatedOrgConfig = orgConfigContent.replace(
    /this\.organizations = organizationsData\.map\(org => \{[\s\S]*?\}\);/,
    `this.organizations = organizationsData.map(org => {
                const mappedOrg = {
                    organization_id: org.id.toString(),
                    organization_name: this.mapSectorToOrganization(org.sector_name || org.name),
                    sector_name: org.sector_name,
                    is_active: org.is_active !== false, // Default to true if not specified
                    sector_id: org.sector_id,
                    is_template: org.is_template || false,
                    created_at: org.created_at,
                    updated_at: org.updated_at
                };
                console.log("[OrganizationConfig] Mapped organization:", JSON.stringify(mappedOrg, null, 2)); // Log each mapped organization as string
                return mappedOrg;
            });`
);

// Add the mapping method
const mappingMethod = `
    /**
     * Maps sector names to organization names for consistency
     * @param {string} sectorName The sector name from API
     * @returns {string} The mapped organization name
     */
    mapSectorToOrganization(sectorName) {
        const mapping = {
            'Engineering Procurement Construction Management': 'Organizations - EPCM',
            'Shared': 'Organizations - Shared',
            'Contractor': 'Organizations - Contractors',
            'Judicial': 'Organizations - Judicial'
        };
        return mapping[sectorName] || sectorName;
    }
`;

// Insert the mapping method before the initialize method
const finalOrgConfig = updatedOrgConfig.replace(
    /async initialize\(force = false\) \{/,
    mappingMethod + '\n    async initialize(force = false) {'
);

fs.writeFileSync(orgConfigPath, finalOrgConfig);
console.log('✅ Updated organization config with sector-to-organization mapping');

// 2. Create a test script to verify the fix
const testScript = `
// Test script to verify organization mapping fix
async function testOrganizationMapping() {
    console.log('=== TESTING ORGANIZATION MAPPING FIX ===');
    
    try {
        // Import the updated organization config
        const { default: organizationConfig } = await import('./client/src/common/js/config/00200-organization-config.js');
        
        // Initialize the config
        await organizationConfig.initialize(true);
        
        // Check if EPCM organization is properly mapped
        const organizations = organizationConfig.getAllOrganizations();
        const epcmOrg = organizations.find(org => org.organization_name === 'Organizations - EPCM');
        
        console.log('Total organizations:', organizations.length);
        console.log('EPCM organization found:', !!epcmOrg);
        if (epcmOrg) {
            console.log('EPCM organization details:', {
                organization_name: epcmOrg.organization_name,
                sector_name: epcmOrg.sector_name,
                organization_id: epcmOrg.organization_id
            });
        }
        
        // Check active organization
        const activeOrg = organizationConfig.getActiveOrganization();
        console.log('Active organization:', activeOrg[0]?.organization_name);
        
        console.log('✅ Organization mapping test completed');
        
    } catch (error) {
        console.error('❌ Error testing organization mapping:', error);
    }
}

// Run the test
testOrganizationMapping();
`;

fs.writeFileSync('test-organization-mapping-fix.js', testScript);
console.log('✅ Created test script for organization mapping fix');

console.log('\n=== FIX SUMMARY ===');
console.log('1. Updated organization config to map sector_name to organization_name');
console.log('2. Added mapSectorToOrganization() method');
console.log('3. Created test script to verify the fix');
console.log('\nThe fix ensures that:');
console.log('- API sector_name "Engineering Procurement Construction Management" maps to "Organizations - EPCM"');
console.log('- Accordion logic can properly filter EPCM pages');
console.log('- Organization filtering works correctly');
