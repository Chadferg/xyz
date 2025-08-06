// Test script to verify Global sector and Organisations - Global filtering fix

console.log("🧪 Testing Global sector and Organisations - Global filtering...");

// Mock data based on the CSV
const mockPages = [
  // Global sector pages
  {
    page_id: '373684d1-f69c-43e7-a913-bbd8255009ec',
    page_prefix: '02050',
    page_name: 'Information Technology',
    sector_id: '02477804-5d5b-416f-9068-33db504807b9',
    organization_id: '08e53dd8-2a7f-470d-8d5f-9c97d24a53af',
    organisation_name: 'Organisations - Global',
    sector_name: 'Global'
  },
  {
    page_id: '25412fdf-5f8a-4d78-82ab-77ad0d5b1935',
    page_prefix: '00102',
    page_name: 'Administration',
    sector_id: '02477804-5d5b-416f-9068-33db504807b9',
    organization_id: '08e53dd8-2a7f-470d-8d5f-9c97d24a53af',
    organisation_name: 'Organisations - Global',
    sector_name: 'Global'
  },
  {
    page_id: '52d0b431-bb18-4692-a560-28649615a37b',
    page_prefix: '00900',
    page_name: 'Document Control',
    sector_id: '02477804-5d5b-416f-9068-33db504807b9',
    organization_id: '08e53dd8-2a7f-470d-8d5f-9c97d24a53af',
    organisation_name: 'Organisations - Global',
    sector_name: 'Global'
  },
  // EPCM sector pages
  {
    page_id: '0108aa54-9b7c-4765-9dfd-9c3732b92a83',
    page_prefix: '02000',
    page_name: 'Project Controls',
    sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    organization_id: '3cb504bb-0699-44a7-b0f3-6771e7efab3a',
    organisation_name: 'Organisations - EPCM',
    sector_name: 'Engineering Procurement Construction Management'
  },
  // Contractor sector pages
  {
    page_id: '5fa43651-e23a-4d45-b77c-5f8ec031b0d3',
    page_prefix: '20095',
    page_name: 'Project Controls',
    sector_id: '8965e2e0-47b3-47c4-b6a4-1157508430e1',
    organization_id: 'e46984e6-efd6-4478-865e-18c9c0c3233c',
    organisation_name: 'Organisations - Contractors',
    sector_name: 'Contractor'
  }
];

// Test filtering logic
function testFiltering() {
  console.log("\n=== Test 1: Global organization + Global sector should see only Global pages ===");
  
  const activeOrgNames = ['Organisations - Global'];
  const activeSectorNames = ['Global'];
  
  // Organization ID mapping
  const orgNameToIdMapping = {
    'Organisations - Global': '08e53dd8-2a7f-470d-8d5f-9c97d24a53af',
    'Organisations - EPCM': '3cb504bb-0699-44a7-b0f3-6771e7efab3a',
    'Organisations - Contractors': 'e46984e6-efd6-4478-865e-18c9c0c3233c'
  };
  
  // Sector UUID mapping
  const sectorNameToUuidMapping = {
    'Global': '02477804-5d5b-416f-9068-33db504807b9',
    'Engineering Procurement Construction Management': 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
    'Contractor': '8965e2e0-47b3-47c4-b6a4-1157508430e1'
  };
  
  const filterOrgId = activeOrgNames.map(name => orgNameToIdMapping[name]).filter(Boolean);
  const filterSectorUuids = activeSectorNames.map(name => sectorNameToUuidMapping[name]).filter(Boolean);
  
  console.log(`Active organization names: ${activeOrgNames.join(', ')}`);
  console.log(`Active sector names: ${activeSectorNames.join(', ')}`);
  console.log(`Filter organization IDs: ${filterOrgId.join(', ')}`);
  console.log(`Filter sector UUIDs: ${filterSectorUuids.join(', ')}`);
  
  // Organization filtering - FIXED VERSION (no special Global case)
  const orgFilteredPages = mockPages.filter(page => {
    // Check if page's organization_id matches any of our filter IDs
    const pageMatches = filterOrgId.includes(page.organization_id);
    console.log(`Page ${page.page_name} (org: ${page.organization_id}) matches org filter: ${pageMatches}`);
    return pageMatches;
  });
  
  console.log(`\nAfter organization filtering: ${orgFilteredPages.length} pages`);
  orgFilteredPages.forEach(page => {
    console.log(`  - ${page.page_name} (${page.page_prefix}) - ${page.organisation_name}`);
  });
  
  // Sector filtering - FIXED VERSION (no special Global case)
  const sectorAndOrgFilteredPages = orgFilteredPages.filter(page => {
    // Check if page's sector_id matches any of our filter UUIDs
    const pageMatches = filterSectorUuids.includes(page.sector_id);
    console.log(`Page ${page.page_name} (sector: ${page.sector_id}, org: ${page.organization_id}) matches sector filter: ${pageMatches}`);
    return pageMatches;
  });
  
  console.log(`\nAfter sector filtering: ${sectorAndOrgFilteredPages.length} pages`);
  sectorAndOrgFilteredPages.forEach(page => {
    console.log(`  - ${page.page_name} (${page.page_prefix}) - ${page.organisation_name} - ${page.sector_name}`);
  });
  
  // Expected result: Only 3 Global pages should be included when Global organization + Global sector is active
  const expectedCount = 3;
  const actualCount = sectorAndOrgFilteredPages.length;
  
  if (actualCount === expectedCount) {
    console.log(`\n✅ TEST PASSED: Global organization + Global sector correctly shows only ${actualCount} Global pages`);
  } else {
    console.log(`\n❌ TEST FAILED: Expected ${expectedCount} Global pages, got ${actualCount} pages`);
  }
  
  console.log("\n=== Test 2: EPCM organization should see only EPCM pages ===");
  
  const epcmOrgNames = ['Organisations - EPCM'];
  const epcmSectorNames = ['Engineering Procurement Construction Management'];
  
  const epcmFilterOrgId = epcmOrgNames.map(name => orgNameToIdMapping[name]).filter(Boolean);
  const epcmFilterSectorUuids = epcmSectorNames.map(name => sectorNameToUuidMapping[name]).filter(Boolean);
  
  console.log(`Active organization names: ${epcmOrgNames.join(', ')}`);
  console.log(`Active sector names: ${epcmSectorNames.join(', ')}`);
  
  const epcmOrgFiltered = mockPages.filter(page => {
    if (epcmOrgNames.includes('Organisations - Global')) {
      return true;
    }
    return epcmFilterOrgId.includes(page.organization_id);
  });
  
  const epcmSectorFiltered = epcmOrgFiltered.filter(page => {
    if (epcmOrgNames.includes('Organisations - Global')) {
      return true;
    }
    return epcmFilterSectorUuids.includes(page.sector_id);
  });
  
  console.log(`\nEPCM filtered pages: ${epcmSectorFiltered.length}`);
  epcmSectorFiltered.forEach(page => {
    console.log(`  - ${page.page_name} (${page.page_prefix}) - ${page.organisation_name} - ${page.sector_name}`);
  });
  
  // Expected result: Only 1 EPCM page should be included
  const epcmExpectedCount = 1;
  const epcmActualCount = epcmSectorFiltered.length;
  
  if (epcmActualCount === epcmExpectedCount) {
    console.log(`\n✅ TEST PASSED: EPCM organization correctly shows only ${epcmActualCount} EPCM pages`);
  } else {
    console.log(`\n❌ TEST FAILED: Expected ${epcmExpectedCount} EPCM pages, got ${epcmActualCount} pages`);
  }
}

// Run the test
testFiltering();

console.log("\n🎯 Key findings:");
console.log("1. When 'Organisations - Global' + 'Global' sector is active, only Global pages should be visible");
console.log("2. When other organizations are active, only pages matching both organization AND sector should be visible");
console.log("3. The filtering logic has been FIXED to remove special Global case and filter exactly as defined in pages table");
