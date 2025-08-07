/**
 * Render Production Environment Chatbot Diagnostic Tests
 * Isolates chatbot display issues in production deployment
 */

const fs = require('fs');
const path = require('path');

class RenderChatbotDiagnostic {
  constructor() {
    this.results = {
      componentStructure: { passed: 0, failed: 0, tests: [] },
      cssLoading: { passed: 0, failed: 0, tests: [] },
      jsModules: { passed: 0, failed: 0, tests: [] },
      renderConfig: { passed: 0, failed: 0, tests: [] },
      buildOutput: { passed: 0, failed: 0, tests: [] }
    };
  }

  log(category, testName, passed, message, details = null) {
    const result = { 
      testName, 
      passed, 
      message, 
      details,
      timestamp: new Date().toISOString() 
    };
    this.results[category].tests.push(result);
    this.results[category][passed ? 'passed' : 'failed']++;
    
    const status = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`[${category.toUpperCase()}] ${status}: ${testName}`);
    console.log(`   ${message}`);
    if (details) {
      console.log(`   Details: ${JSON.stringify(details, null, 2)}`);
    }
  }

  // Test 1: Component Structure and Imports
  testComponentStructure() {
    console.log('\n=== Testing Component Structure ===');
    
    try {
      // Check if ChatbotBase component exists and is properly structured
      const chatbotBasePath = 'client/src/components/chatbots/base/ChatbotBase.js';
      if (!fs.existsSync(chatbotBasePath)) {
        this.log('componentStructure', 'ChatbotBase File Exists', false, 
          'ChatbotBase.js file not found', { path: chatbotBasePath });
        return;
      }

      const chatbotContent = fs.readFileSync(chatbotBasePath, 'utf8');
      
      // Check React imports
      const hasReactImport = chatbotContent.includes("import React") && 
                            chatbotContent.includes("useState") && 
                            chatbotContent.includes("useRef");
      this.log('componentStructure', 'React Imports', hasReactImport,
        hasReactImport ? 'React hooks properly imported' : 'Missing React imports');

      // Check PropTypes
      const hasPropTypes = chatbotContent.includes("import PropTypes") && 
                          chatbotContent.includes("ChatbotBase.propTypes");
      this.log('componentStructure', 'PropTypes Definition', hasPropTypes,
        hasPropTypes ? 'PropTypes properly defined' : 'Missing PropTypes definition');

      // Check export
      const hasExport = chatbotContent.includes("export default ChatbotBase");
      this.log('componentStructure', 'Default Export', hasExport,
        hasExport ? 'Component properly exported' : 'Missing default export');

      // Check if component is used in 00435 page
      const pagePath = 'client/src/pages/00435-contracts-post-award/components/00435-contracts-post-award-page.js';
      if (fs.existsSync(pagePath)) {
        const pageContent = fs.readFileSync(pagePath, 'utf8');
        const usesChatbot = pageContent.includes("import ChatbotBase") && 
                           pageContent.includes("<ChatbotBase");
        this.log('componentStructure', 'Page Integration', usesChatbot,
          usesChatbot ? 'ChatbotBase properly integrated in 00435 page' : 'ChatbotBase not found in 00435 page');
      }

    } catch (error) {
      this.log('componentStructure', 'File Access Error', false, 
        `Error reading component files: ${error.message}`);
    }
  }

  // Test 2: CSS Loading and Styles
  testCSSLoading() {
    console.log('\n=== Testing CSS Loading ===');
    
    try {
      // Check chatbot base CSS
      const chatbotCSSPath = 'client/src/components/chatbots/base/chatbot-base.css';
      if (!fs.existsSync(chatbotCSSPath)) {
        this.log('cssLoading', 'Chatbot CSS File', false, 
          'chatbot-base.css file not found', { path: chatbotCSSPath });
      } else {
        const cssContent = fs.readFileSync(chatbotCSSPath, 'utf8');
        
        // Check for essential chatbot styles
        const hasToggleButton = cssContent.includes('.document-chat-toggle-button');
        const hasChatWindow = cssContent.includes('.document-chat-window');
        const hasContainer = cssContent.includes('.document-chatbot-container');
        
        this.log('cssLoading', 'Essential CSS Classes', 
          hasToggleButton && hasChatWindow && hasContainer,
          `Toggle: ${hasToggleButton}, Window: ${hasChatWindow}, Container: ${hasContainer}`);

        // Check for z-index management
        const hasZIndex = cssContent.includes('z-index');
        this.log('cssLoading', 'Z-Index Management', hasZIndex,
          hasZIndex ? 'Z-index styles found' : 'Missing z-index management');
      }

      // Check page-specific CSS
      const pageCSSPath = 'client/src/common/css/pages/00435-contracts-post-award/00435-pages-style.css';
      if (fs.existsSync(pageCSSPath)) {
        const pageCSS = fs.readFileSync(pageCSSPath, 'utf8');
        const importsChatbotCSS = pageCSS.includes('chatbot-base.css') || 
                                 pageCSS.includes('@import') && pageCSS.includes('components');
        this.log('cssLoading', 'CSS Import Chain', importsChatbotCSS,
          importsChatbotCSS ? 'CSS imports properly configured' : 'Missing CSS import chain');
      }

    } catch (error) {
      this.log('cssLoading', 'CSS File Access Error', false, 
        `Error reading CSS files: ${error.message}`);
    }
  }

  // Test 3: JavaScript Module Resolution
  testJSModules() {
    console.log('\n=== Testing JavaScript Module Resolution ===');
    
    try {
      // Check webpack configuration
      const webpackConfigPath = 'client/config/webpack.config.cjs';
      if (fs.existsSync(webpackConfigPath)) {
        const webpackContent = fs.readFileSync(webpackConfigPath, 'utf8');
        
        // Check for module resolution
        const hasModuleResolution = webpackContent.includes('resolve') && 
                                   webpackContent.includes('alias');
        this.log('jsModules', 'Webpack Module Resolution', hasModuleResolution,
          hasModuleResolution ? 'Module resolution configured' : 'Missing module resolution config');

        // Check for CSS handling
        const hasCSSLoader = webpackContent.includes('css-loader') || 
                            webpackContent.includes('style-loader');
        this.log('jsModules', 'CSS Loader Configuration', hasCSSLoader,
          hasCSSLoader ? 'CSS loaders configured' : 'Missing CSS loader configuration');
      }

      // Check package.json build scripts
      const clientPackagePath = 'client/package.json';
      if (fs.existsSync(clientPackagePath)) {
        const packageContent = JSON.parse(fs.readFileSync(clientPackagePath, 'utf8'));
        
        const hasBuildScript = packageContent.scripts && packageContent.scripts.build;
        this.log('jsModules', 'Build Script', !!hasBuildScript,
          hasBuildScript ? `Build script: ${hasBuildScript}` : 'Missing build script');

        // Check for React dependencies
        const hasReact = packageContent.dependencies && packageContent.dependencies.react;
        this.log('jsModules', 'React Dependency', !!hasReact,
          hasReact ? `React version: ${hasReact}` : 'Missing React dependency');
      }

    } catch (error) {
      this.log('jsModules', 'Module Config Error', false, 
        `Error reading module configuration: ${error.message}`);
    }
  }

  // Test 4: Render-Specific Configuration
  testRenderConfig() {
    console.log('\n=== Testing Render Configuration ===');
    
    try {
      // Check for render.yaml or similar deployment config
      const renderConfigFiles = [
        'render.yaml',
        '.render.yaml',
        'render.yml',
        '.render.yml'
      ];

      let renderConfigFound = false;
      for (const configFile of renderConfigFiles) {
        if (fs.existsSync(configFile)) {
          renderConfigFound = true;
          const configContent = fs.readFileSync(configFile, 'utf8');
          
          // Check for build command
          const hasBuildCommand = configContent.includes('build') || 
                                 configContent.includes('npm run build');
          this.log('renderConfig', 'Render Build Command', hasBuildCommand,
            hasBuildCommand ? 'Build command configured in render config' : 'Missing build command in render config');
          break;
        }
      }

      if (!renderConfigFound) {
        this.log('renderConfig', 'Render Config File', false, 
          'No render configuration file found');
      }

      // Check package.json for render-specific scripts
      const rootPackagePath = 'package.json';
      if (fs.existsSync(rootPackagePath)) {
        const packageContent = JSON.parse(fs.readFileSync(rootPackagePath, 'utf8'));
        
        const hasBuildScript = packageContent.scripts && packageContent.scripts.build;
        this.log('renderConfig', 'Root Build Script', !!hasBuildScript,
          hasBuildScript ? `Build script: ${hasBuildScript}` : 'Missing root build script');

        // Check for start script
        const hasStartScript = packageContent.scripts && packageContent.scripts.start;
        this.log('renderConfig', 'Start Script', !!hasStartScript,
          hasStartScript ? `Start script: ${hasStartScript}` : 'Missing start script');
      }

    } catch (error) {
      this.log('renderConfig', 'Render Config Error', false, 
        `Error reading render configuration: ${error.message}`);
    }
  }

  // Test 5: Build Output Analysis
  testBuildOutput() {
    console.log('\n=== Testing Build Output ===');
    
    try {
      // Check if build directory exists
      const buildDirs = [
        'client/dist',
        'client/dist2',
        'client/build',
        'dist',
        'build'
      ];

      let buildDirFound = false;
      let buildDirPath = null;

      for (const dir of buildDirs) {
        if (fs.existsSync(dir)) {
          buildDirFound = true;
          buildDirPath = dir;
          break;
        }
      }

      this.log('buildOutput', 'Build Directory Exists', buildDirFound,
        buildDirFound ? `Build directory found: ${buildDirPath}` : 'No build directory found');

      if (buildDirFound) {
        // Check for main JS file
        const files = fs.readdirSync(buildDirPath);
        const hasJSFile = files.some(file => file.endsWith('.js'));
        const hasCSSFile = files.some(file => file.endsWith('.css'));
        const hasHTMLFile = files.some(file => file.endsWith('.html'));

        this.log('buildOutput', 'Build Assets', hasJSFile && hasCSSFile,
          `JS: ${hasJSFile}, CSS: ${hasCSSFile}, HTML: ${hasHTMLFile}`);

        // Check for source maps (helpful for debugging)
        const hasSourceMaps = files.some(file => file.endsWith('.map'));
        this.log('buildOutput', 'Source Maps', hasSourceMaps,
          hasSourceMaps ? 'Source maps available for debugging' : 'No source maps found');
      }

    } catch (error) {
      this.log('buildOutput', 'Build Output Error', false, 
        `Error analyzing build output: ${error.message}`);
    }
  }

  // Test 6: Runtime Environment Variables
  testEnvironmentVariables() {
    console.log('\n=== Testing Environment Variables ===');
    
    try {
      // Check for .env files
      const envFiles = ['.env', '.env.production', '.env.local', 'client/.env'];
      let envFound = false;

      for (const envFile of envFiles) {
        if (fs.existsSync(envFile)) {
          envFound = true;
          const envContent = fs.readFileSync(envFile, 'utf8');
          
          // Check for API base URL
          const hasAPIBaseURL = envContent.includes('API_BASE_URL') || 
                               envContent.includes('REACT_APP_API_BASE_URL');
          this.log('renderConfig', 'API Base URL Config', hasAPIBaseURL,
            hasAPIBaseURL ? 'API base URL configured' : 'Missing API base URL configuration');
          
          break;
        }
      }

      this.log('renderConfig', 'Environment File', envFound,
        envFound ? 'Environment configuration found' : 'No environment file found');

    } catch (error) {
      this.log('renderConfig', 'Environment Variables Error', false, 
        `Error reading environment variables: ${error.message}`);
    }
  }

  // Generate diagnostic report with specific Render recommendations
  generateDiagnosticReport() {
    console.log('\n' + '='.repeat(70));
    console.log('RENDER CHATBOT DIAGNOSTIC REPORT');
    console.log('='.repeat(70));
    
    let totalPassed = 0;
    let totalFailed = 0;
    const criticalIssues = [];
    const recommendations = [];
    
    Object.keys(this.results).forEach(category => {
      const { passed, failed, tests } = this.results[category];
      totalPassed += passed;
      totalFailed += failed;
      
      console.log(`\n${category.toUpperCase()}:`);
      console.log(`  ✅ Passed: ${passed}`);
      console.log(`  ❌ Failed: ${failed}`);
      
      // Collect critical issues
      const failedTests = tests.filter(test => !test.passed);
      failedTests.forEach(test => {
        criticalIssues.push(`${category}: ${test.testName} - ${test.message}`);
      });
    });
    
    console.log('\n🔍 CRITICAL ISSUES FOUND:');
    if (criticalIssues.length === 0) {
      console.log('  ✅ No critical issues detected');
    } else {
      criticalIssues.forEach((issue, index) => {
        console.log(`  ${index + 1}. ${issue}`);
      });
    }

    // Generate Render-specific recommendations
    console.log('\n🚀 RENDER DEPLOYMENT RECOMMENDATIONS:');
    
    if (criticalIssues.some(issue => issue.includes('CSS'))) {
      recommendations.push('Add CSS import verification to build process');
      recommendations.push('Ensure MiniCssExtractPlugin is configured in webpack');
    }
    
    if (criticalIssues.some(issue => issue.includes('Build'))) {
      recommendations.push('Verify build script runs successfully: npm run build');
      recommendations.push('Check build output directory is correctly configured');
    }
    
    if (criticalIssues.some(issue => issue.includes('Module'))) {
      recommendations.push('Add module resolution debugging to webpack config');
      recommendations.push('Verify all imports use correct relative paths');
    }

    // Always include these for Render
    recommendations.push('Set NODE_ENV=production in Render environment');
    recommendations.push('Verify static file serving is configured');
    recommendations.push('Check browser console for runtime errors');
    recommendations.push('Enable verbose logging: window.__CHATBOT_VERBOSE__ = true');

    recommendations.forEach((rec, index) => {
      console.log(`  ${index + 1}. ${rec}`);
    });

    console.log('\n🔧 IMMEDIATE DEBUG STEPS:');
    console.log('  1. Check browser console on Render deployment');
    console.log('  2. Verify network requests to chatbot endpoints');
    console.log('  3. Inspect DOM for ChatbotBase component presence');
    console.log('  4. Test with: window.__CHATBOT_VERBOSE__ = true');
    console.log('  5. Check CSS loading in browser dev tools');

    return {
      totalIssues: criticalIssues.length,
      criticalIssues,
      recommendations,
      results: this.results
    };
  }

  // Run all diagnostic tests
  async runDiagnostics() {
    console.log('🔍 Starting Render Chatbot Diagnostic...\n');
    
    this.testComponentStructure();
    this.testCSSLoading();
    this.testJSModules();
    this.testRenderConfig();
    this.testBuildOutput();
    this.testEnvironmentVariables();
    
    return this.generateDiagnosticReport();
  }
}

// Export for use in other scripts
module.exports = RenderChatbotDiagnostic;

// Run diagnostics if called directly
if (require.main === module) {
  const diagnostic = new RenderChatbotDiagnostic();
  diagnostic.runDiagnostics().then(report => {
    process.exit(report.totalIssues > 0 ? 1 : 0);
  }).catch(error => {
    console.error('❌ Diagnostic failed:', error);
    process.exit(1);
  });
}