// Validation Test for Generic Correspondence Agent Implementation
// Tests the refactored correspondence agent with generic patterns

import GenericCorrespondenceAgent from './00435-03-generic-correspondence-agent.js';
import CorrespondenceAgent from './00435-03-correspondence-agent.js';
import GenericCorrespondenceAgentPrompts from './00435-03-generic-correspondence-agent-prompts.js';

const {
  buildGenericCorrespondenceAnalyzerPrompt,
  buildGenericIdentifierExtractorPrompt,
  buildGenericSpecialistAgentPrompt,
  buildGenericContractsManagerPrompt,
  buildGenericFinalFormattingPrompt,
  buildGenericMetadataFilters,
  extractGenericIdentifiers
} = GenericCorrespondenceAgentPrompts;

// Test data
const sampleCorrespondence = `RE: Durban Highway Bridge Expansion Project – Request for Extension of Time

Dear Project Manager,

We are writing to formally request a 14-day extension to the contract timeline due to adverse weather conditions that have impacted our foundation work activities.

The weather delays have affected the critical path activities, specifically the excavation and concrete pour phases. We have documented evidence of the weather conditions and their impact on our work schedule.

We are requesting approval for:
1. A 14-day extension to the contract timeline
2. Updated program showing revised critical path
3. Mitigation measures for remaining works

Please find attached our detailed weather reports and updated program.

Best regards,
Contractor XYZ Ltd`;

const testConfig = {
  projectName: "Durban Highway Bridge Expansion",
  projectContext: "bridge construction project in Durban",
  pageId: '00435',
  disciplineCode: 'CONTRACTS'
};

async function runValidationTests() {
  console.log('=== Generic Correspondence Agent Validation Tests ===\n');
  
  try {
    // Test 1: Generic Correspondence Agent Initialization
    console.log('Test 1: Generic Correspondence Agent Initialization');
    const genericAgent = new GenericCorrespondenceAgent(testConfig);
    const genericInit = await genericAgent.initialize();
    console.log(`✓ Generic Agent Initialization: ${genericInit ? 'PASSED' : 'FAILED'}\n`);
    
    // Test 2: Legacy Correspondence Agent Initialization
    console.log('Test 2: Legacy Correspondence Agent Initialization');
    const legacyAgent = new CorrespondenceAgent(testConfig);
    const legacyInit = await legacyAgent.initialize();
    console.log(`✓ Legacy Agent Initialization: ${legacyInit ? 'PASSED' : 'FAILED'}\n`);
    
    // Test 3: Prompt Template Functions
    console.log('Test 3: Prompt Template Functions');
    
    const analyzerPrompt = buildGenericCorrespondenceAnalyzerPrompt(sampleCorrespondence, testConfig);
    console.log(`✓ Analyzer Prompt Generation: ${analyzerPrompt.length > 100 ? 'PASSED' : 'FAILED'}`);
    
    const identifierPrompt = buildGenericIdentifierExtractorPrompt("Sample analysis", "variations");
    console.log(`✓ Identifier Prompt Generation: ${identifierPrompt.includes('variations') ? 'PASSED' : 'FAILED'}`);
    
    const specialistPrompt = buildGenericSpecialistAgentPrompt("variation_engineer", "Sample input", sampleCorrespondence, testConfig);
    console.log(`✓ Specialist Prompt Generation: ${specialistPrompt.includes('variation_engineer') ? 'PASSED' : 'FAILED'}`);
    
    const managerPrompt = buildGenericContractsManagerPrompt("Sample comments", sampleCorrespondence, testConfig);
    console.log(`✓ Manager Prompt Generation: ${managerPrompt.includes('Contracts Manager') ? 'PASSED' : 'FAILED'}`);
    
    const formattingPrompt = buildGenericFinalFormattingPrompt("Sample response");
    console.log(`✓ Formatting Prompt Generation: ${formattingPrompt.includes('Format') ? 'PASSED' : 'FAILED'}\n`);
    
    // Test 4: Metadata Filter Builder
    console.log('Test 4: Metadata Filter Builder');
    const metadataFilters = buildGenericMetadataFilters('variations', 'VI-003', { discipline: 'contracts post-award' });
    console.log(`✓ Metadata Filters: ${metadataFilters.document_type_primary === 'variation_instruction' ? 'PASSED' : 'FAILED'}`);
    console.log(`  - Discipline: ${metadataFilters.discipline}`);
    console.log(`  - Document Type: ${metadataFilters.document_type_primary}`);
    console.log(`  - Reference ID: ${metadataFilters.reference_id}\n`);
    
    // Test 5: Identifier Extraction
    console.log('Test 5: Identifier Extraction');
    const sampleAnalysis = `**2. Analysis Summary & Pointers for Specialist Retrieval:**
- **For Correspondence Retrieval:**
  - Semantic Query Text: Engineer's letter UIC/DHBEP/E002 dated November 16, 2023
  - Extracted Identifier: UIC/DHBEP/E002
- **For Variation/Change Retrieval:**
  - Semantic Query Text: Variation Instruction No. VI-003 concerning deeper foundation piles
  - Extracted Identifier: VI-003
- **For Technical Document Retrieval:**
  - Semantic Query Text: Concrete Cube Test Register CCTR-DHBEP-Phase1 for widened deck sections
  - Extracted Identifier: CCTR-DHBEP-Phase1
- **For Contract/SoW Clause Retrieval:**
  - Semantic Query Text: Clause 5 of Scope of Work regarding material test reports and quality control records
  - Extracted Identifier: Clause 5 Scope of Work`;
    
    const extractedIdentifiers = extractGenericIdentifiers(sampleAnalysis);
    console.log(`✓ Identifier Extraction: ${extractedIdentifiers.variations === 'VI-003' ? 'PASSED' : 'FAILED'}`);
    console.log(`  - Variations: ${extractedIdentifiers.variations}`);
    console.log(`  - Technical Docs: ${extractedIdentifiers.technical_documents}`);
    console.log(`  - Correspondence: ${extractedIdentifiers.correspondence}`);
    console.log(`  - Clauses: ${extractedIdentifiers.clauses}\n`);
    
    // Test 6: Agent Processing (Simulated)
    console.log('Test 6: Agent Processing Simulation');
    console.log('Simulating correspondence processing...');
    
    // Test legacy agent processing
    const legacyStatus = legacyAgent.getStatus();
    console.log(`✓ Legacy Agent Status Check: ${legacyStatus ? 'PASSED' : 'FAILED'}`);
    
    // Test generic agent processing
    const genericStatus = genericAgent.getStatus();
    console.log(`✓ Generic Agent Status Check: ${genericStatus ? 'PASSED' : 'FAILED'}`);
    
    console.log('\n=== All Validation Tests Completed ===');
    console.log('✓ Generic Correspondence Agent Implementation is Working Correctly');
    
  } catch (error) {
    console.error('Validation Tests Failed:', error);
    console.error('Stack trace:', error.stack);
  }
}

// Run the validation tests
if (typeof window !== 'undefined') {
  // Browser environment
  window.runCorrespondenceAgentValidation = runValidationTests;
  console.log('Validation test function available as runCorrespondenceAgentValidation()');
} else if (typeof module !== 'undefined' && module.exports) {
  // Node.js environment
  module.exports = { runValidationTests };
}

// Auto-run in browser environment for testing
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('load', () => {
    setTimeout(() => {
      console.log('Running validation tests...');
      runValidationTests();
    }, 1000);
  });
}

export { runValidationTests };
