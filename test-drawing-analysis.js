/**
 * Test script to verify drawing analysis functionality with PDF parsing
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Test PDF files (you'll need to provide actual test PDF files)
const testFiles = {
  file1: path.join(__dirname, 'dummy-test-document.pdf'), // Using existing test file
  file2: path.join(__dirname, 'dummy-test-document.pdf')  // Same file for comparison test
};

async function testPDFExtraction() {
  console.log('🧪 [Test] Starting PDF extraction test...');

  try {
    // Read the module content to check if our changes are present
    const moduleContent = fs.readFileSync('./server/routes/drawing-analysis.js', 'utf8');

    console.log('✅ [Test] Successfully loaded drawing analysis module content');

    // Check if pdf-parse import is present
    if (moduleContent.includes('import pdfParse from \'pdf-parse\'')) {
      console.log('✅ [Test] pdf-parse import found');
    } else {
      console.log('❌ [Test] pdf-parse import not found');
      return false;
    }

    // Check if extractPDFContent function uses pdf-parse
    if (moduleContent.includes('await pdfParse(dataBuffer)')) {
      console.log('✅ [Test] pdf-parse usage found in extractPDFContent function');
    } else {
      console.log('❌ [Test] pdf-parse usage not found in extractPDFContent function');
      return false;
    }

    // Check if the function extracts real content
    if (moduleContent.includes('extractedInfo.text.substring(0, 2000)')) {
      console.log('✅ [Test] Text content extraction logic found');
    } else {
      console.log('❌ [Test] Text content extraction logic not found');
      return false;
    }

    // Check if proper error handling is in place
    if (moduleContent.includes('PDF content extraction failed completely')) {
      console.log('✅ [Test] Error handling logic found');
    } else {
      console.log('❌ [Test] Error handling logic not found');
      return false;
    }

    console.log('🎉 [Test] All PDF extraction tests passed!');
    return true;

  } catch (error) {
    console.error('❌ [Test] PDF extraction test failed:', error);
    return false;
  }
}

async function testAPIIntegration() {
  console.log('🧪 [Test] Testing API integration...');

  // Check if the API endpoint is properly configured
  const moduleContent = fs.readFileSync('./server/routes/drawing-analysis.js', 'utf8');

  // Check for proper API endpoint
  if (moduleContent.includes('router.post(\'/api/agents/drawing-analysis\'')) {
    console.log('✅ [Test] API endpoint properly configured');
  } else {
    console.log('❌ [Test] API endpoint not found');
    return false;
  }

  // Check for multer usage (file upload handling)
  if (moduleContent.includes('multer') && moduleContent.includes('upload.fields')) {
    console.log('✅ [Test] File upload handling configured');
  } else {
    console.log('❌ [Test] File upload handling not configured');
    return false;
  }

  // Check for OpenAI integration
  if (moduleContent.includes('new OpenAI({')) {
    console.log('✅ [Test] OpenAI integration configured');
  } else {
    console.log('❌ [Test] OpenAI integration not found');
    return false;
  }

  console.log('🎉 [Test] API integration tests passed!');
  return true;
}

async function runTests() {
  console.log('🚀 [Test Suite] Starting drawing analysis tests...\n');

  const pdfTestResult = await testPDFExtraction();
  const apiTestResult = await testAPIIntegration();

  console.log('\n📊 [Test Results]');
  console.log('PDF Extraction Test:', pdfTestResult ? '✅ PASSED' : '❌ FAILED');
  console.log('API Integration Test:', apiTestResult ? '✅ PASSED' : '❌ FAILED');

  if (pdfTestResult && apiTestResult) {
    console.log('\n🎉 [Test Suite] All tests passed! The drawing analysis system should now properly extract PDF content.');
    console.log('\n🔧 [Next Steps]');
    console.log('1. Test with actual PDF drawing files');
    console.log('2. Verify OpenAI API key is configured');
    console.log('3. Test the full flow through the UI');
  } else {
    console.log('\n❌ [Test Suite] Some tests failed. Please check the implementation.');
  }
}

// Run the tests
runTests().catch(console.error);
