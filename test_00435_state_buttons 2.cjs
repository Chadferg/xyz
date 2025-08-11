/**
 * Test for 00435 page state buttons functionality
 */

const puppeteer = require('puppeteer');
const path = require('path');

async function testStateButtons() {
  console.log('Testing 00435 State Buttons Functionality...\n');
  
  let browser;
  try {
    // Launch browser
    browser = await puppeteer.launch({
      headless: false, // Run in visible mode for debugging
      slowMo: 50, // Slow down operations for better visibility
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Set viewport size
    await page.setViewport({ width: 1200, height: 800 });
    
    // Listen for console logs
    page.on('console', msg => console.log('Browser Console:', msg.text()));
    
    // Navigate to the page
    console.log('Navigating to 00435 Contracts Post-Award page...');
    await page.goto('http://localhost:3001/contracts-post-award', {
      waitUntil: 'networkidle2',
      timeout: 30000
    });
    
    // Wait for React to render
    console.log('Waiting for React to render...');
    await page.waitForSelector('.contracts-post-award-page', { timeout: 10000 });
    
    // Check if state buttons exist
    console.log('Checking for state buttons...');
    const stateButtons = await page.$$('.state-button');
    console.log(`Found ${stateButtons.length} state buttons`);
    
    if (stateButtons.length === 0) {
      console.log('❌ No state buttons found!');
      return false;
    }
    
    // Check button labels
    const buttonLabels = [];
    for (let i = 0; i < stateButtons.length; i++) {
      const text = await page.evaluate(el => el.textContent, stateButtons[i]);
      buttonLabels.push(text.trim());
    }
    console.log('Button labels:', buttonLabels);
    
    // Test clicking each button
    for (let i = 0; i < stateButtons.length; i++) {
      const buttonText = buttonLabels[i];
      console.log(`\nTesting click on "${buttonText}" button...`);
      
      // Click the button
      await stateButtons[i].click();
      
      // Wait a bit for state change
      await page.waitForTimeout(1000);
      
      // Check if the button becomes active
      const isActive = await page.evaluate((selector) => {
        const button = document.querySelector(selector);
        return button && button.classList.contains('active');
      }, `.state-button:nth-child(${i + 1})`);
      
      if (isActive) {
        console.log(`✅ "${buttonText}" button became active after click`);
      } else {
        console.log(`❌ "${buttonText}" button did not become active after click`);
      }
      
      // Check if modal buttons appear for this state
      const modalButtons = await page.$$('.modal-trigger-button');
      console.log(`  Modal buttons visible: ${modalButtons.length}`);
      
      if (modalButtons.length > 0) {
        console.log(`  ✅ Modal buttons appeared for "${buttonText}" state`);
      } else {
        console.log(`  ⚠️ No modal buttons appeared for "${buttonText}" state`);
      }
    }
    
    console.log('\n🎉 State button test completed!');
    return true;
    
  } catch (error) {
    console.error('❌ Error during state button test:', error.message);
    console.error('Stack trace:', error.stack);
    return false;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Run the test
testStateButtons()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Test failed with error:', error);
    process.exit(1);
  });
