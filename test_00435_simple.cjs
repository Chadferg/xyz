/**
 * Simple test to verify 00435 page is working
 */

const fs = require('fs');
const path = require('path');

function testSimple() {
  console.log('Running simple 00435 page test...\n');
  
  // Check if component file exists
  const componentPath = 'client/src/pages/00435-contracts-post-award/components/00435-contracts-post-award-page.js';
  const componentExists = fs.existsSync(path.join(process.cwd(), componentPath));
  console.log(`Component file exists: ${componentExists ? '✓' : '✗'}`);
  
  // Check if index file exists
  const indexPath = 'client/src/pages/00435-contracts-post-award/00435-index.js';
  const indexExists = fs.existsSync(path.join(process.cwd(), indexPath));
  console.log(`Index file exists: ${indexExists ? '✓' : '✗'}`);
  
  // Check if CSS file exists
  const cssPath = 'client/src/common/css/pages/00435-contracts-post-award/00435-pages-style.css';
  const cssExists = fs.existsSync(path.join(process.cwd(), cssPath));
  console.log(`CSS file exists: ${cssExists ? '✓' : '✗'}`);
  
  // Check if background images exist
  const defaultImagePath = 'client/public/assets/default/00435.png';
  const civilsImagePath = 'client/public/assets/civils/00435.png';
  
  const defaultImageExists = fs.existsSync(path.join(process.cwd(), defaultImagePath));
  const civilsImageExists = fs.existsSync(path.join(process.cwd(), civilsImagePath));
  
  console.log(`Default background image exists: ${defaultImageExists ? '✓' : '✗'}`);
  console.log(`Civils background image exists: ${civilsImageExists ? '✓' : '✗'}`);
  
  // Check if App.js imports the page
  const appPath = 'client/src/App.js';
  const appExists = fs.existsSync(path.join(process.cwd(), appPath));
  
  if (appExists) {
    const appContent = fs.readFileSync(path.join(process.cwd(), appPath), 'utf8');
    const importsPage = appContent.includes('ContractsPostAwardPage');
    const hasRoute = appContent.includes('/contracts-post-award');
    console.log(`App.js imports ContractsPostAwardPage: ${importsPage ? '✓' : '✗'}`);
    console.log(`App.js has /contracts-post-award route: ${hasRoute ? '✓' : '✗'}`);
  } else {
    console.log('App.js not found: ✗');
  }
  
  console.log('\nSimple test completed.');
}

// Run test
testSimple();
