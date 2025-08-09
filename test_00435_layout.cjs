/**
 * Simple layout test for 00435 page
 */

const http = require('http');

function testLayout() {
  console.log('Testing 00435 page layout...');
  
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
      // Check key elements
      const checks = {
        'Has DOCTYPE': data.includes('<!DOCTYPE html>'),
        'Has React root': data.includes('id="root"'),
        'Has page class': data.includes('contracts-post-award-page'),
        'Has navigation container': data.includes('navigation-container'),
        'Has modal container': data.includes('modal-button-container'),
        'Has logout button': data.includes('logout-button'),
        'Has background image': data.includes('00435.png') || data.includes('background-image')
      };
      
      console.log('00435 Page Layout Test Results:');
      Object.entries(checks).forEach(([check, result]) => {
        console.log(`  ${check}: ${result ? '✓' : '✗'}`);
      });
      
      const allPass = Object.values(checks).every(result => result);
      console.log(`\nOverall Result: ${allPass ? 'PASS' : 'FAIL'}`);
    });
  });
  
  req.on('error', (error) => {
    console.error('Error:', error.message);
  });
  
  req.end();
}

// Run test
testLayout();
