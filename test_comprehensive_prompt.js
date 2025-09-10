#!/usr/bin/env node

import DrawingAnalysisController from './server/src/controllers/drawingAnalysisController.js';

/**
 * Test script to verify the controller uses the comprehensive prompt
 */
async function testComprehensivePrompt() {
  console.log('🧪 Testing comprehensive prompt retrieval...');

  try {
    // Test that the controller can retrieve the comprehensive prompt
    const prompt = await DrawingAnalysisController.getDrawingAnalysisPrompt();

    console.log('✅ Successfully retrieved prompt');
    console.log(`📝 Prompt length: ${prompt.length} characters`);
    console.log('📄 First 200 characters:');
    console.log(prompt.substring(0, 200) + '...');

    // Check if it contains our key elements
    const checks = [
      { name: 'Individual room listings', test: /EVERY SINGLE ROOM/g },
      { name: 'Zero abbreviations', test: /continuing in similar fashion/g },
      { name: 'Comprehensive coverage', test: /PROFESSIONAL ARCHITECTURAL SPECIALIZATION/g },
      { name: 'Room comparison section', test: /COMPREHENSIVE ROOM COMPARISON/g },
      { name: 'Door analysis format', test: /Door ID D1:/g }
    ];

    let passed = 0;
    checks.forEach(check => {
      if (check.test.test(prompt)) {
        console.log(`✅ Contains: ${check.name}`);
        passed++;
      } else {
        console.log(`❌ Missing: ${check.name}`);
      }
    });

    console.log(`\n📊 Prompt Quality Check: ${passed}/${checks.length} requirements met`);

    if (passed > 3) {
      console.log('🎉 Comprehensive prompt successfully loaded and verified!');
    } else {
      console.log('⚠️  Prompt may need updates - some key elements missing');
    }

    return true;

  } catch (error) {
    console.error('❌ Error testing prompt:', error);
    return false;
  }
}

testComprehensivePrompt();
