/**
 * Simple background image test for 00435 page
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

function testBackgroundImage() {
  console.log('Testing 00435 background image accessibility...');
  
  // Check if background image files exist
  const imagePaths = [
    'client/public/assets/default/00435.png',
    'client/public/assets/civils/00435.png'
  ];
  
  imagePaths.forEach(imagePath => {
    const fullPath = path.join(process.cwd(), imagePath);
    const exists = fs.existsSync(fullPath);
    console.log(`  ${imagePath}: ${exists ? '✓ Found' : '✗ Not found'}`);
  });
  
  // Test CSS background image reference
  const cssPath = 'client/src/common/css/pages/00435-contracts-post-award/00435-pages-style.css';
  const cssFullPath = path.join(process.cwd(), cssPath);
  
  if (fs.existsSync(cssFullPath)) {
    const cssContent = fs.readFileSync(cssFullPath, 'utf8');
    const hasBackgroundReference = cssContent.includes('00435.png');
    console.log(`  CSS references 00435.png: ${hasBackgroundReference ? '✓ Yes' : '✗ No'}`);
  } else {
    console.log(`  CSS file not found: ✗`);
  }
  
  console.log('\nBackground image test completed.');
}

// Run test
testBackgroundImage();
