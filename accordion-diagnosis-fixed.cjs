#!/usr/bin/env node

/**
 * Accordion Diagnosis Script - Fixed Version
 * Analyzes the provided CSV data to identify accordion issues
 */

const fs = require('fs');
const path = require('path');

// Read the CSV data
const accordionSectionsPath = '/Users/alistairtennant/Downloads/accordion_sections_rows.csv';
const pagesPath = '/Users/alistairtennant/Downloads/pages_rows (18).csv';
const mappingPath = '/Users/alistairtennant/Downloads/section_organization_mapping_rows.csv';

console.log('🔍 ACCORDION DIAGNOSIS REPORT');
console.log('================================\n');

// Parse CSV data
function parseCSV(csvContent) {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    data.push(row);
  }
  
  return data;
}

try {
  // Read and parse CSV files
  const accordionSectionsContent = fs.readFileSync(accordionSectionsPath, 'utf8');
  const pagesContent = fs.readFileSync(pagesPath, 'utf8');
  const mappingContent = fs.readFileSync(mappingPath, 'utf8');

  const accordionSections = parseCSV(accordionSectionsContent);
  const pagesData = parseCSV(pagesContent);
  const mappings = parseCSV(mappingContent);

  console.log('📊 DATA OVERVIEW');
  console.log('-----------------');
  console.log(`Accordion Sections: ${accordionSections.length}`);
  console.log(`Pages: ${pagesData.length}`);
  console.log(`Organization Mappings: ${mappings.length}`);

  // Analyze accordion sections
  console.log('\n📋 ACCORDION SECTIONS ANALYSIS');
  console.log('-------------------------------');
  
  const sectionsBySector = {};
  const sectionsByParent = {};
  
  accordionSections.forEach(section => {
    const sector = section.sector || 'unknown';
    if (!sectionsBySector[sector]) sectionsBySector[sector] = [];
    sectionsBySector[sector].push(section);
    
    const parent = section.parent_section_key || 'root';
    if (!sectionsByParent[parent]) sectionsByParent[parent] = [];
    sectionsByParent[parent].push(section);
  });

  console.log('\nSections by Sector:');
  Object.entries(sectionsBySector).forEach(([sector, sections]) => {
    console.log(`  ${sector}: ${sections.length} sections`);
  });

  console.log('\nSections by Parent:');
  Object.entries(sectionsByParent).forEach(([parent, sections]) => {
    console.log(`  ${parent}: ${sections.length} sections`);
  });

  // Analyze pages
  console.log('\n📄 PAGES ANALYSIS');
  console.log('-----------------');
  
  const pagesBySector = {};
  const pagesByOrganization = {};
  const pagesByParent = {};
  
  pagesData.forEach(page => {
    const sector = page.sector_name || 'unknown';
    if (!pagesBySector[sector]) pagesBySector[sector] = [];
    pagesBySector[sector].push(page);
    
    const org = page.organisation_name || page.organization_id || 'unknown';
    if (!pagesByOrganization[org]) pagesByOrganization[org] = [];
    pagesByOrganization[org].push(page);
    
    const parent = page.parent_page_id || 'root';
    if (!pagesByParent[parent]) pagesByParent[parent] = [];
    pagesByParent[parent].push(page);
  });

  console.log('\nPages by Sector:');
  Object.entries(pagesBySector).forEach(([sector, pages]) => {
    console.log(`  ${sector}: ${pages.length} pages`);
  });

  console.log('\nPages by Organization:');
  Object.entries(pagesByOrganization).forEach(([org, pages]) => {
    console.log(`  ${org}: ${pages.length} pages`);
  });

  // Check for potential issues
  console.log('\n⚠️  POTENTIAL ISSUES');
  console.log('--------------------');

  // Issue 1: Check if accordion sections have corresponding pages
  console.log('\n1. SECTION-PAGE MAPPING ISSUES:');
  accordionSections.forEach(section => {
    const sectionKey = section.section_key?.replace('accordion-button-', '');
    const matchingPages = pagesData.filter(page => page.page_prefix === sectionKey);
    
    if (matchingPages.length === 0) {
      console.log(`  ❌ Section "${section.title}" (${sectionKey}) has no matching pages`);
    } else {
      console.log(`  ✅ Section "${section.title}" (${sectionKey}) has ${matchingPages.length} matching pages`);
    }
  });

  // Issue 2: Check for orphaned pages
  console.log('\n2. ORPHANED PAGES:');
  const allPrefixes = [...new Set(pagesData.map(p => p.page_prefix))];
  const sectionPrefixes = accordionSections.map(s => s.section_key?.replace('accordion-button-', ''));
  
  allPrefixes.forEach(prefix => {
    if (!sectionPrefixes.includes(prefix)) {
      const orphanedPages = pagesData.filter(p => p.page_prefix === prefix);
      console.log(`  ⚠️  Pages with prefix "${prefix}" have no corresponding section (${orphanedPages.length} pages)`);
    }
  });

  // Issue 3: Check hierarchy consistency
  console.log('\n3. HIERARCHY ISSUES:');
  accordionSections.forEach(section => {
    if (section.parent_section_key) {
      const parentExists = accordionSections.some(s => s.section_key === section.parent_section_key);
      if (!parentExists) {
        console.log(`  ❌ Section "${section.title}" has non-existent parent: ${section.parent_section_key}`);
      }
    }
  });

  // Issue 4: Check display order
  console.log('\n4. DISPLAY ORDER ISSUES:');
  const displayOrders = accordionSections.map(s => parseInt(s.display_order) || 999);
  const hasDuplicates = new Set(displayOrders).size !== displayOrders.length;
  if (hasDuplicates) {
    console.log('  ⚠️  Duplicate display_order values detected');
  }

  // Issue 5: Check organization mappings
  console.log('\n5. ORGANIZATION MAPPING ISSUES:');
  const mappedSections = mappings.map(m => m.section_key);
  accordionSections.forEach(section => {
    if (!mappedSections.includes(section.section_key)) {
      console.log(`  ❌ Section "${section.title}" (${section.section_key}) has no organization mapping`);
    }
  });

  // Issue 6: Check sector consistency
  console.log('\n6. SECTOR CONSISTENCY:');
  const accordionSectors = [...new Set(accordionSections.map(s => s.sector))];
  const pageSectors = [...new Set(pagesData.map(p => p.sector_name))];
  
  console.log('  Accordion sectors:', accordionSectors);
  console.log('  Page sectors:', pageSectors);
  
  const mismatchedSectors = accordionSectors.filter(s => !pageSectors.includes(s) && s !== 'global');
  if (mismatchedSectors.length > 0) {
    console.log(`  ⚠️  Sectors in accordion but not in pages: ${mismatchedSectors.join(', ')}`);
  }

  // Issue 7: Check for missing core sections
  console.log('\n7. CORE SECTIONS STATUS:');
  const coreSections = ['00100', '00102', '00800', '00825', '00835', '00850', '00860', '00870', '00875', '00880', '00882', '00883', '00884', '00885', '00886', '00888', '00890', '00895', '00900', '01000', '01100', '01200', '01300', '01400', '01500', '01600', '01700', '01800', '01850', '01900', '02000', '02050', '02075', '02100', '02200', '02250', '02400', '02500', '03000'];
  
  coreSections.forEach(prefix => {
    const section = accordionSections.find(s => s.section_key === `accordion-button-${prefix}`);
    const sectionPages = pagesData.filter(p => p.page_prefix === prefix);
    
    if (!section) {
      console.log(`  ❌ Missing section: ${prefix}`);
    } else if (sectionPages.length === 0) {
      console.log(`  ⚠️  Section ${prefix} exists but has no pages`);
    } else {
      console.log(`  ✅ Section ${prefix} exists with ${sectionPages.length} pages`);
    }
  });

  // Issue 8: Check sector mapping
  console.log('\n8. SECTOR MAPPING ISSUES:');
  const sectorMapping = {
    'epcm': 'Engineering Procurement Construction Management',
    'epc': 'Engineering Procurement Construction Management',
    'contractor': 'Contractor',
    'judicial': 'Judicial',
    'global': 'Shared'
  };
  
  accordionSections.forEach(section => {
    const expectedPageSector = sectorMapping[section.sector];
    if (expectedPageSector) {
      const matchingPages = pagesData.filter(p => p.sector_name === expectedPageSector);
      console.log(`  ${section.title} (${section.sector}) -> ${expectedPageSector}: ${matchingPages.length} pages`);
    }
  });

  console.log('\n🔍 DIAGNOSIS COMPLETE');
  console.log('=====================');

} catch (error) {
  console.error('❌ Error reading CSV files:', error.message);
  console.error('Stack:', error.stack);
}
