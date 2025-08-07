/**
 * 00435 Contracts Post-Award Chatbot Integration Validation Tests
 * Tests authentication, error handling, and UI positioning compliance
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class ChatbotIntegrationValidator {
  constructor() {
    this.results = {
      authentication: { passed: 0, failed: 0, tests: [] },
      errorHandling: { passed: 0, failed: 0, tests: [] },
      uiPositioning: { passed: 0, failed: 0, tests: [] },
      dependencies: { passed: 0, failed: 0, tests: [] }
    };
  }

  log(category, testName, passed, message) {
    const result = { testName, passed, message, timestamp: new Date().toISOString() };
    this.results[category].tests.push(result);
    this.results[category][passed ? 'passed' : 'failed']++;
    
    const status = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`[${category.toUpperCase()}] ${status}: ${testName} - ${message}`);
  }

  // Test 1: Authentication Headers Validation
  testAuthenticationHeaders() {
    console.log('\n=== Testing Authentication Headers ===');
    
    try {
      const chatbotBasePath = 'client/src/components/chatbots/base/ChatbotBase.js';
      const content = fs.readFileSync(chatbotBasePath, 'utf8');
      
      // Test JWT header in message API
      const hasMessageAuth = content.includes("'Authorization': `Bearer ${localStorage.getItem('jwt')}`") &&
                            content.includes('method: \'POST\'');
      this.log('authentication', 'Message API JWT Header', hasMessageAuth, 
        hasMessageAuth ? 'JWT authentication header found in message API' : 'Missing JWT header in message API');

      // Test JWT header in document count API
      const hasDocCountAuth = content.includes('/api/chat/document/accessible/') &&
                             content.includes("'Authorization': `Bearer ${localStorage.getItem('jwt')}`");
      this.log('authentication', 'Document Count API JWT Header', hasDocCountAuth,
        hasDocCountAuth ? 'JWT authentication header found in document count API' : 'Missing JWT header in document count API');

      // Test JWT header in conversation deletion API
      const hasConvDeleteAuth = content.includes('method: \'DELETE\'') &&
                               content.includes("'Authorization': `Bearer ${localStorage.getItem('jwt')}`");
      this.log('authentication', 'Conversation Delete API JWT Header', hasConvDeleteAuth,
        hasConvDeleteAuth ? 'JWT authentication header found in conversation delete API' : 'Missing JWT header in conversation delete API');

    } catch (error) {
      this.log('authentication', 'File Access', false, `Error reading ChatbotBase.js: ${error.message}`);
    }
  }

  // Test 2: Error Handling and Session Recovery
  testErrorHandling() {
    console.log('\n=== Testing Error Handling ===');
    
    try {
      const chatbotBasePath = 'client/src/components/chatbots/base/ChatbotBase.js';
      const content = fs.readFileSync(chatbotBasePath, 'utf8');
      
      // Test 401 error handling
      const has401Handling = content.includes('response.status === 401') &&
                            content.includes('localStorage.removeItem(\'jwt\')') &&
                            content.includes('sessionStorage.clear()');
      this.log('errorHandling', '401 Authentication Error Handling', has401Handling,
        has401Handling ? '401 error handling with session cleanup implemented' : 'Missing 401 error handling');

      // Test session recovery
      const hasSessionRecovery = content.includes('Authentication failed') &&
                                content.includes('window.location.reload()') &&
                                content.includes('setTimeout');
      this.log('errorHandling', 'Session Recovery Mechanism', hasSessionRecovery,
        hasSessionRecovery ? 'Session recovery with auto-refresh implemented' : 'Missing session recovery mechanism');

      // Test error message display
      const hasErrorDisplay = content.includes('Your session has expired') &&
                             content.includes('isError: true');
      this.log('errorHandling', 'User-Friendly Error Messages', hasErrorDisplay,
        hasErrorDisplay ? 'User-friendly error messages implemented' : 'Missing user-friendly error messages');

    } catch (error) {
      this.log('errorHandling', 'File Access', false, `Error reading ChatbotBase.js: ${error.message}`);
    }
  }

  // Test 3: UI Positioning Compliance
  testUIPositioning() {
    console.log('\n=== Testing UI Positioning ===');
    
    try {
      const cssPath = 'client/src/common/css/pages/00435-contracts-post-award/00435-pages-style.css';
      const content = fs.readFileSync(cssPath, 'utf8');
      
      // Test CSS Grid usage instead of transform
      const usesGridPositioning = content.includes('display: grid') &&
                                 content.includes('place-items: center') &&
                                 !content.includes('transform: translateX(-50%)');
      this.log('uiPositioning', 'CSS Grid Positioning', usesGridPositioning,
        usesGridPositioning ? 'CSS Grid positioning implemented, transform removed' : 'Still using transform-based positioning');

      // Test CSS variables usage
      const usesCSSVariables = content.includes('var(--space-') &&
                              content.includes('var(--space-4');
      this.log('uiPositioning', 'CSS Variables Usage', usesCSSVariables,
        usesCSSVariables ? 'CSS variables properly implemented' : 'Missing CSS variables');

      // Test pointer-events control
      const hasPointerEvents = content.includes('pointer-events: none') &&
                              content.includes('pointer-events: auto');
      this.log('uiPositioning', 'Pointer Events Control', hasPointerEvents,
        hasPointerEvents ? 'Pointer events properly controlled' : 'Missing pointer events control');

      // Test responsive grid layout
      const hasResponsiveGrid = content.includes('grid-template-columns: repeat(auto-fit') &&
                               content.includes('minmax(');
      this.log('uiPositioning', 'Responsive Grid Layout', hasResponsiveGrid,
        hasResponsiveGrid ? 'Responsive grid layout implemented' : 'Missing responsive grid layout');

    } catch (error) {
      this.log('uiPositioning', 'File Access', false, `Error reading CSS file: ${error.message}`);
    }
  }

  // Test 4: Dependency Versions
  testDependencyVersions() {
    console.log('\n=== Testing Dependency Versions ===');
    
    try {
      // Check root package.json
      const rootPackagePath = 'package.json';
      const rootPackage = JSON.parse(fs.readFileSync(rootPackagePath, 'utf8'));
      
      // Test LangChain version
      const langchainVersion = rootPackage.dependencies?.langchain;
      const hasValidLangChain = langchainVersion && langchainVersion.includes('0.3.');
      this.log('dependencies', 'LangChain Version', hasValidLangChain,
        hasValidLangChain ? `LangChain version ${langchainVersion} is current` : `LangChain version ${langchainVersion} may be outdated`);

      // Test Supabase version
      const supabaseVersion = rootPackage.dependencies?.['@supabase/supabase-js'];
      const hasValidSupabase = supabaseVersion && parseFloat(supabaseVersion.replace(/[^\d.]/g, '')) >= 2.50;
      this.log('dependencies', 'Supabase Version', hasValidSupabase,
        hasValidSupabase ? `Supabase version ${supabaseVersion} is current` : `Supabase version ${supabaseVersion} may need update`);

      // Check client package.json
      const clientPackagePath = 'client/package.json';
      const clientPackage = JSON.parse(fs.readFileSync(clientPackagePath, 'utf8'));
      
      // Test React version
      const reactVersion = clientPackage.dependencies?.react;
      const hasValidReact = reactVersion && reactVersion.includes('18.');
      this.log('dependencies', 'React Version', hasValidReact,
        hasValidReact ? `React version ${reactVersion} is current` : `React version ${reactVersion} may need update`);

    } catch (error) {
      this.log('dependencies', 'Package File Access', false, `Error reading package files: ${error.message}`);
    }
  }

  // Test 5: API Endpoint Security
  testAPIEndpointSecurity() {
    console.log('\n=== Testing API Endpoint Security ===');
    
    try {
      // Check server routes for authentication middleware
      const routesPath = 'server/src/routes/approvals-routes.js';
      if (fs.existsSync(routesPath)) {
        const content = fs.readFileSync(routesPath, 'utf8');
        
        const hasAuthMiddleware = content.includes('authenticateToken') ||
                                 content.includes('verifyToken') ||
                                 content.includes('jwt');
        this.log('authentication', 'Server Auth Middleware', hasAuthMiddleware,
          hasAuthMiddleware ? 'Authentication middleware found in routes' : 'Missing authentication middleware in routes');
      } else {
        this.log('authentication', 'Server Routes File', false, 'Server routes file not found');
      }

    } catch (error) {
      this.log('authentication', 'Server File Access', false, `Error reading server files: ${error.message}`);
    }
  }

  // Generate comprehensive report
  generateReport() {
    console.log('\n' + '='.repeat(60));
    console.log('CHATBOT INTEGRATION VALIDATION REPORT');
    console.log('='.repeat(60));
    
    let totalPassed = 0;
    let totalFailed = 0;
    
    Object.keys(this.results).forEach(category => {
      const { passed, failed, tests } = this.results[category];
      totalPassed += passed;
      totalFailed += failed;
      
      console.log(`\n${category.toUpperCase()}:`);
      console.log(`  ✅ Passed: ${passed}`);
      console.log(`  ❌ Failed: ${failed}`);
      console.log(`  📊 Success Rate: ${passed + failed > 0 ? Math.round((passed / (passed + failed)) * 100) : 0}%`);
    });
    
    console.log('\nOVERALL SUMMARY:');
    console.log(`  ✅ Total Passed: ${totalPassed}`);
    console.log(`  ❌ Total Failed: ${totalFailed}`);
    console.log(`  📊 Overall Success Rate: ${totalPassed + totalFailed > 0 ? Math.round((totalPassed / (totalPassed + totalFailed)) * 100) : 0}%`);
    
    // Compliance status
    const complianceThreshold = 80;
    const overallSuccessRate = totalPassed + totalFailed > 0 ? Math.round((totalPassed / (totalPassed + totalFailed)) * 100) : 0;
    const isCompliant = overallSuccessRate >= complianceThreshold;
    
    console.log(`\n🎯 COMPLIANCE STATUS: ${isCompliant ? '✅ COMPLIANT' : '❌ NON-COMPLIANT'}`);
    console.log(`   Required: ${complianceThreshold}% | Achieved: ${overallSuccessRate}%`);
    
    if (!isCompliant) {
      console.log('\n🔧 REMEDIATION REQUIRED:');
      Object.keys(this.results).forEach(category => {
        const failedTests = this.results[category].tests.filter(test => !test.passed);
        if (failedTests.length > 0) {
          console.log(`\n   ${category.toUpperCase()}:`);
          failedTests.forEach(test => {
            console.log(`     • ${test.testName}: ${test.message}`);
          });
        }
      });
    }
    
    return {
      compliant: isCompliant,
      successRate: overallSuccessRate,
      totalTests: totalPassed + totalFailed,
      results: this.results
    };
  }

  // Run all validation tests
  async runAllTests() {
    console.log('🚀 Starting 00435 Chatbot Integration Validation...\n');
    
    this.testAuthenticationHeaders();
    this.testErrorHandling();
    this.testUIPositioning();
    this.testDependencyVersions();
    this.testAPIEndpointSecurity();
    
    return this.generateReport();
  }
}

// Export for use in other scripts
module.exports = ChatbotIntegrationValidator;

// Run tests if called directly
if (require.main === module) {
  const validator = new ChatbotIntegrationValidator();
  validator.runAllTests().then(report => {
    process.exit(report.compliant ? 0 : 1);
  }).catch(error => {
    console.error('❌ Validation failed:', error);
    process.exit(1);
  });
}