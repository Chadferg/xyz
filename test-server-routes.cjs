// Test if server routes are properly loaded
const express = require('express');

async function testServerRoutes() {
  console.log('🧪 TESTING SERVER ROUTE REGISTRATION');
  console.log('==================================================');
  
  try {
    // Test if we can import the route file directly
    console.log('1. Testing direct route import...');
    const accordionRoute = await import('./server/src/routes/accordion-sections-routes.js');
    console.log('✅ Route file imported successfully');
    console.log('   Route type:', typeof accordionRoute.default);
    
    // Test if we can create a simple Express app and mount the route
    console.log('2. Testing route mounting...');
    const app = express();
    app.use('/api/accordion-sections', accordionRoute.default);
    console.log('✅ Route mounted successfully');
    
    // Test if we can start a simple server
    console.log('3. Testing server startup...');
    const server = app.listen(3061, () => {
      console.log('✅ Test server started on port 3061');
      
      // Test the route
      setTimeout(async () => {
        try {
          console.log('4. Testing route endpoint...');
          const response = await fetch('http://localhost:3061/api/accordion-sections');
          console.log(`   Status: ${response.status}`);
          
          if (response.ok) {
            const data = await response.json();
            console.log('✅ Route responded successfully');
            console.log('   Response:', data);
          } else {
            console.log('❌ Route returned error status');
          }
        } catch (error) {
          console.log('❌ Route test failed:', error.message);
        } finally {
          server.close();
          console.log('🔚 Test server closed');
        }
      }, 1000);
    });
    
  } catch (error) {
    console.error('❌ Route test failed:', error);
  }
}

testServerRoutes();
