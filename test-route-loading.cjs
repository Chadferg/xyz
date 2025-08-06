// Test if the accordion sections route can be imported
async function testRouteLoading() {
  console.log('🧪 Testing accordion sections route loading...');
  
  try {
    console.log('1. Testing route file import...');
    const accordionSectionsRoutes = await import('./server/src/routes/accordion-sections-routes.js');
    console.log('✅ Route file imported successfully');
    console.log('   Default export type:', typeof accordionSectionsRoutes.default);
    
    console.log('2. Testing if it\'s an Express router...');
    if (accordionSectionsRoutes.default && typeof accordionSectionsRoutes.default === 'function') {
      console.log('✅ Route appears to be a valid Express router');
    } else {
      console.log('❌ Route is not a valid Express router');
      console.log('   Actual export:', accordionSectionsRoutes);
    }
    
    console.log('3. Testing Supabase import in route...');
    const supabase = await import('./server/src/config/supabase.js');
    console.log('✅ Supabase config imported successfully');
    
    console.log('4. Testing direct route execution...');
    // Try to create a simple Express app and mount the route
    const express = await import('express');
    const app = express.default();
    
    try {
      app.use('/api/accordion-sections', accordionSectionsRoutes.default);
      console.log('✅ Route mounted successfully on test Express app');
    } catch (mountError) {
      console.log('❌ Failed to mount route:', mountError.message);
    }
    
  } catch (error) {
    console.error('❌ Route loading failed:', error);
    console.error('   Error details:', {
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 5).join('\n')
    });
  }
}

testRouteLoading().then(() => {
  console.log('\n✅ Route loading test completed');
}).catch(error => {
  console.error('\n❌ Route loading test failed:', error);
});
