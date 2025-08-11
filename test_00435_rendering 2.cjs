/**
 * Test to check if 00435 page is rendering correctly
 */

const http = require('http');

function testRendering() {
  console.log('Testing 00435 Page Rendering...\n');
  
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/contracts-post-award',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('=== 00435 Page Rendering Test ===\n');
      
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
      console.log('- Response preview (first 200 chars):');
      console.log('  ' + data.substring(0, 200).replace(/\n/g, '\\n'));
      
      // Check if it looks like a minimal React app (problematic)
      if (data.length < 500 && hasRootDiv) {
        console.log('\n⚠️  Warning: Page appears to be minimally rendered.');
        console.log('   This might indicate JavaScript is not executing properly.');
        console.log('   Check browser console for JavaScript errors.');
      }
      
      // Check for common error patterns
      const hasErrorIndicators = data.includes('Error') || data.includes('500') || data.includes('404');
      if (hasErrorIndicators) {
        console.log('\n⚠️  Warning: Found potential error indicators in response.');
      }
      
      console.log('\n✅ Rendering test completed!');
      console.log('\n💡 Next steps:');
      console.log('1. Open http://localhost:3001/contracts-post-award in browser');
      console.log('2. Check browser console for JavaScript errors');
      console.log('3. Verify state buttons appear and are clickable');
      console.log('4. Check network tab for failed resource loads');
    });
  });
  
  req.on('error', (error) => {
    console.error('❌ Error loading page:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Ensure development server is running (./build_and_serve.sh)');
    console.log('2. Check if port 3001 is available');
    console.log('3. Verify no firewall blocking localhost connections');
  });
  
  req.end();
}

// Run the test
testRendering();
