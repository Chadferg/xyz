const fs = require('fs');
const path = require('path');

// Read the current modal file
const modalPath = 'client/src/pages/00435-contracts-post-award/components/modals/00435-02-UpsertFileModal-Enhanced.js';
const modalContent = fs.readFileSync(modalPath, 'utf8');

console.log('🔍 Analyzing UpsertFileModal for Active Entities integration...');

// Check if active entities integration already exists
const hasActiveEntitiesImport = modalContent.includes('activeEntitiesService') || modalContent.includes('a_0900_active_entities');
const hasActiveEntitiesState = modalContent.includes('activeEntities') && modalContent.includes('useState');
const hasActiveEntitiesEffect = modalContent.includes('loadActiveEntities') || modalContent.includes('getActiveEntities');

console.log('\n📊 Current Integration Status:');
console.log(`✅ Active Entities Import: ${hasActiveEntitiesImport ? 'Present' : 'Missing'}`);
console.log(`✅ Active Entities State: ${hasActiveEntitiesState ? 'Present' : 'Missing'}`);
console.log(`✅ Active Entities Loading: ${hasActiveEntitiesEffect ? 'Present' : 'Missing'}`);

// Analyze current dropdown behavior
const hasOrganisationState = modalContent.includes('setOrganisation');
const hasProjectState = modalContent.includes('setProject');
const hasProjectPhaseState = modalContent.includes('setProjectPhase');

console.log('\n📋 Current Dropdown States:');
console.log(`✅ Organisation Selection: ${hasOrganisationState ? 'Present' : 'Missing'}`);
console.log(`✅ Project Selection: ${hasProjectState ? 'Present' : 'Missing'}`);
console.log(`✅ Project Phase Selection: ${hasProjectPhaseState ? 'Present' : 'Missing'}`);

// Check for localStorage usage
const hasLocalStorage = modalContent.includes('localStorage');
console.log(`✅ LocalStorage Usage: ${hasLocalStorage ? 'Present' : 'Missing'}`);

console.log('\n🎯 Integration Plan:');
console.log('1. ✅ Create activeEntitiesService to load saved entities');
console.log('2. ✅ Add active entities state to modal');
console.log('3. ✅ Load active entities on modal open');
console.log('4. ✅ Pre-fill dropdowns with active entities');
console.log('5. ✅ Add visual indicators for pre-filled values');
console.log('6. ✅ Allow users to override pre-filled values');

console.log('\n📝 Required Changes:');
console.log('- Import active entities service');
console.log('- Add useEffect to load active entities');
console.log('- Pre-fill organisation, project, and project phase');
console.log('- Add UI indicators showing values are from active entities');
console.log('- Maintain backward compatibility');

console.log('\n✅ Analysis complete! Ready to implement integration.');
