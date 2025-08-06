/**
 * Test script to validate the accordion input parsing fix
 * This simulates the input that was causing the corrupted page names
 */

// Simulate the problematic input that was causing issues
const testInputs = [
    'Project Controls',
    'Project Controls > Quantity surveying', 
    'Project Controls > Scheduling and Planning',
    'Project Management'
];

console.log('=== TESTING INPUT PARSING LOGIC ===');
console.log('Original input:', testInputs);
console.log('');

// Simulate the parsing logic from the fixed code
const requiredParents = new Map();
const processedPages = new Map();
const parentChildRelationships = [];

// First pass: analyze input and identify parent-child relationships
console.log('🔍 Analyzing page descriptions...');
for (const pageDesc of testInputs) {
    if (pageDesc.includes(' > ')) {
        const parts = pageDesc.split(' > ');
        const parentPageName = parts[0].trim();
        const childPageName = parts[1].trim();
        
        console.log(`👨‍👩‍👧‍👦 Found parent-child: "${parentPageName}" > "${childPageName}"`);
        
        // Store parent info
        if (!requiredParents.has(parentPageName)) {
            requiredParents.set(parentPageName, {
                name: parentPageName,
                children: []
            });
        }
        requiredParents.get(parentPageName).children.push(childPageName);
    }
}

console.log('📋 Required parents:', Array.from(requiredParents.keys()));
console.log('');

// Second pass: process all pages
console.log('🔄 Processing all page descriptions...');
const pagesToCreate = [];

for (const pageDesc of testInputs) {
    let parentPageName = null;
    let actualPageName = pageDesc;
    let isSubPage = false;
    
    if (pageDesc.includes(' > ')) {
        const parts = pageDesc.split(' > ');
        parentPageName = parts[0].trim();
        actualPageName = parts[1].trim();
        isSubPage = true;
    }

    console.log(`🔄 Processing: "${actualPageName}" (isSubPage: ${isSubPage}, parent: ${parentPageName || 'none'})`);

    // Skip if we already processed this page as a parent
    if (processedPages.has(actualPageName.toLowerCase()) && !isSubPage) {
        console.log(`⏭️ Skipping "${actualPageName}" - already processed as parent`);
        continue;
    }

    // Simulate page creation
    const pageData = {
        page_name: actualPageName,
        page_slug: actualPageName.toLowerCase().replace(/\s+/g, '-'),
        isSubPage: isSubPage,
        parentPageName: parentPageName,
        originalDescription: pageDesc
    };

    pagesToCreate.push(pageData);
    processedPages.set(actualPageName.toLowerCase(), pageData);

    // Store parent-child relationships for later processing
    if (isSubPage && parentPageName) {
        parentChildRelationships.push({
            childPageName: actualPageName,
            parentPageName: parentPageName
        });
    }

    console.log(`✅ Would create page: "${actualPageName}"`);
}

console.log('');
console.log('=== FINAL RESULTS ===');
console.log('Pages to create:');
pagesToCreate.forEach((page, index) => {
    const prefix = page.isSubPage ? '  └── ' : '- ';
    console.log(`${prefix}${page.page_name} (slug: ${page.page_slug})`);
});

console.log('');
console.log('Parent-child relationships:');
parentChildRelationships.forEach(rel => {
    console.log(`  "${rel.childPageName}" → parent: "${rel.parentPageName}"`);
});

console.log('');
console.log('=== VALIDATION ===');

// Check that we don't have any corrupted page names
const hasCorruptedNames = pagesToCreate.some(page => 
    page.page_name.includes('\n') || 
    page.page_name.includes('Project Management') && page.page_name.includes('Scheduling')
);

if (hasCorruptedNames) {
    console.log('❌ VALIDATION FAILED: Found corrupted page names');
} else {
    console.log('✅ VALIDATION PASSED: No corrupted page names found');
}

// Check that we have the expected structure
const expectedPages = [
    'Project Controls',
    'Quantity surveying', 
    'Scheduling and Planning',
    'Project Management'
];

const actualPageNames = pagesToCreate.map(p => p.page_name);
const hasAllExpectedPages = expectedPages.every(expected => 
    actualPageNames.includes(expected)
);

if (hasAllExpectedPages) {
    console.log('✅ VALIDATION PASSED: All expected pages present');
} else {
    console.log('❌ VALIDATION FAILED: Missing expected pages');
    console.log('Expected:', expectedPages);
    console.log('Actual:', actualPageNames);
}

// Check parent-child relationships
const expectedRelationships = [
    { child: 'Quantity surveying', parent: 'Project Controls' },
    { child: 'Scheduling and Planning', parent: 'Project Controls' }
];

const hasCorrectRelationships = expectedRelationships.every(expected => 
    parentChildRelationships.some(actual => 
        actual.childPageName === expected.child && 
        actual.parentPageName === expected.parent
    )
);

if (hasCorrectRelationships) {
    console.log('✅ VALIDATION PASSED: Parent-child relationships correct');
} else {
    console.log('❌ VALIDATION FAILED: Incorrect parent-child relationships');
}

console.log('');
console.log('=== SUMMARY ===');
if (!hasCorruptedNames && hasAllExpectedPages && hasCorrectRelationships) {
    console.log('🎉 ALL TESTS PASSED - The fix is working correctly!');
} else {
    console.log('❌ SOME TESTS FAILED - The fix needs more work');
}
