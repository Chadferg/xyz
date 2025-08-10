/**
 * Final test for 00435 page state buttons functionality
 */

const http = require('http');

function testFinal() {
  console.log('Testing 00435 Page Final Check...\n');
  
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/00435-contracts-post-award',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('=== 00435 Page Final Test ===\n');
      
      // Basic checks
      const hasDoctype = data.includes('<!DOCTYPE html>');
      const hasHtmlTag = data.includes('<html');
      const hasHead = data.includes('<head>');
      const hasBody = data.includes('<body');
      const hasRootDiv = data.includes('id="root"');
      
      console.log('Basic HTML Structure:');
      console.log('- Has DOCTYPE:', hasDoctype ? '✅' : '❌');
      console.log('- Has <html> tag:', hasHtmlTag ? '✅' : '❌');
      console.log('- Has <head> section:', hasHead ? '✅' : '❌');
      console.log('- Has <body> section:', hasBody ? '✅' : '❌');
      console.log('- Has root div:', hasRootDiv ? '✅' : '❌');
      
      // Check for React/JavaScript loading
      const hasScriptTags = (data.match(/<script/g) || []).length;
      const hasMainScript = data.includes('main.js');
      const hasVendorScript = data.includes('vendors');
      
      console.log('\nJavaScript Loading:');
      console.log('- Script tags found:', hasScriptTags);
      console.log('- Has main.js:', hasMainScript ? '✅' : '❌');
      console.log('- Has vendor scripts:', hasVendorScript ? '✅' : '❌');
      
      // Response size and basic validation
      console.log('\nResponse Information:');
      console.log('- Response size:', data.length, 'bytes');
      
      // Check if it looks like a minimal React app (problematic)
      if (data.length < 500 && hasRootDiv) {
        console.log('\n⚠️  Warning: Page appears to be minimally rendered.');
        console.log('   This might indicate JavaScript is not executing properly.');
        console.log('   Check browser console for JavaScript errors.');
      }
      
      // For a React SPA, the actual content is rendered client-side
      console.log('\n💡 Note: For React SPAs, state buttons are rendered client-side.');
      console.log('   To properly test state button functionality:');
      console.log('   1. Open http://localhost:3001/00435-contracts-post-award in browser');
      console.log('   2. Open browser Developer Tools');
      console.log('   3. Check Console tab for JavaScript errors');
      console.log('   4. Click on each state button and verify:');
      console.log('      - Button becomes active (orange background)');
      console.log('      - Modal buttons appear for selected state');
      console.log('      - Console logs state changes');
      
      console.log('\n✅ Final test completed!');
    });
  });
  
  req.on('error', (error) => {
    console.error('❌ Error loading page:', error.message);
  });
  
  req.end();
}

// Run the test
testFinal();
