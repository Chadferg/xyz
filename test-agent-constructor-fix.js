#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

// Test to verify GenericCorrespondenceAgent constructor issue and fix it
console.log('🧪 [Constructor Test] Testing GenericCorrespondenceAgent instantiation...');

// Test 1: ES6 dynamic import
console.log('\n📦 [Constructor Test] Testing ES6 dynamic import...');
async function testES6Import() {
  try {
    const module = await import('./client/src/pages/00435-contracts-post-award/components/agents/00435-03-generic-correspondence-agent.js');
    const GenericCorrespondenceAgent = module.default;
    
    console.log('✅ [Constructor Test] ES6 import successful');
    console.log('🔍 [Constructor Test] Module keys:', Object.keys(module));
    console.log('🔍 [Constructor Test] Default export type:', typeof GenericCorrespondenceAgent);
    console.log('🔍 [Constructor Test] Is function:', typeof GenericCorrespondenceAgent === 'function');
    console.log('🔍 [Constructor Test] Constructor name:', GenericCorrespondenceAgent?.name);
    
    if (typeof GenericCorrespondenceAgent === 'function') {
      const agent = new GenericCorrespondenceAgent({
        pageId: '00435',
        disciplineCode: 'CONTRACTS',
        userId: 'TEST_USER',
        projectName: 'Test Project',
        projectContext: 'test environment'
      });
      
      console.log('✅ [Constructor Test] Agent instantiation successful with ES6 import');
      console.log('🎯 [Constructor Test] Agent created:', {
        pageId: agent.pageId,
        disciplineCode: agent.disciplineCode,
        isProcessing: agent.isProcessing,
        workflowLength: agent.workflow.length
      });
      
      // Test 2: Try processing a correspondence to verify functionality
      console.log('\n🚀 [Constructor Test] Testing processCorrespondence method...');
      
      const testCorrespondence = "Test correspondence for agent processing verification";
      const testOptions = {
        onProgress: (step, description, data) => {
          console.log(`🔄 [Constructor Test] Progress Update - Step ${step}: ${description}`, data || '');
        }
      };
      
      console.log('📞 [Constructor Test] Calling processCorrespondence...');
      const result = await agent.processCorrespondence(testCorrespondence, testOptions);
      
      console.log('✅ [Constructor Test] processCorrespondence completed successfully');
      console.log('📝 [Constructor Test] Result preview:', result.substring(0, 100) + '...');
      
    } else {
      console.error('❌ [Constructor Test] ES6 import did not return a constructor function');
    }
    
  } catch (error) {
    console.error('❌ [Constructor Test] ES6 import or processing failed:', error.message);
    console.error('❌ [Constructor Test] Stack trace:', error.stack);
  }
}

// Test 3: Examine the actual file content to check exports
console.log('\n📄 [Constructor Test] Examining file exports...');
try {
  const filePath = './client/src/pages/00435-contracts-post-award/components/agents/00435-03-generic-correspondence-agent.js';
  const fileContent = fs.readFileSync(filePath, 'utf8');
  
  // Check for export patterns
  const hasDefaultExport = fileContent.includes('export default');
  const hasModuleExports = fileContent.includes('module.exports');
  const hasWindowGlobal = fileContent.includes('window.GenericCorrespondenceAgent');
  const hasClassDeclaration = fileContent.includes('class GenericCorrespondenceAgent');
  
  console.log('🔍 [Constructor Test] Export pattern analysis:');
  console.log('  - Has default export:', hasDefaultExport);
  console.log('  - Has module.exports:', hasModuleExports);
  console.log('  - Has window global:', hasWindowGlobal);
  console.log('  - Has class declaration:', hasClassDeclaration);
  
  // Extract the export lines
  const exportLines = fileContent
    .split('\n')
    .filter(line => line.includes('export') || line.includes('module.exports') || line.includes('window.GenericCorrespondenceAgent'))
    .map(line => line.trim());
    
  console.log('📋 [Constructor Test] Export lines found:');
  exportLines.forEach((line, index) => {
    console.log(`  ${index + 1}: ${line}`);
  });
  
} catch (error) {
  console.error('❌ [Constructor Test] Error reading file:', error.message);
}

// Run the main test
await testES6Import();

console.log('\n🏁 [Constructor Test] Test completed');
