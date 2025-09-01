/**
 * Debug script to test project data flow
 * Run with: node debug-projects.js
 */

async function debugProjects() {
  console.log('=== Project Data Flow Debug Script ===\n');
  
  // Test 1: Check if API server is running
  console.log('1. Testing API server connectivity...');
  try {
    const apiResponse = await fetch('http://localhost:3060/api/projects');
    console.log('   API Server Status:', apiResponse.status);
    console.log('   API Server OK:', apiResponse.ok);
    
    if (apiResponse.ok) {
      const projects = await apiResponse.json();
      console.log('   Projects fetched successfully:', projects.length);
      console.log('   Sample projects:', projects.slice(0, 3));
    } else {
      const errorText = await apiResponse.text();
      console.log('   API Error:', errorText);
    }
  } catch (error) {
    console.log('   API Connection Error:', error.message);
  }
  
  // Test 2: Check project routes file
  console.log('\n2. Checking project routes file...');
  try {
    const fs = await import('fs');
    const path = await import('path');
    const { fileURLToPath } = await import('url');
    
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    
    const projectRoutesPath = path.join(__dirname, 'server/src/routes/project-routes.js');
    const exists = fs.existsSync(projectRoutesPath);
    console.log('   Project routes file exists:', exists);
    
    if (exists) {
      const content = fs.readFileSync(projectRoutesPath, 'utf8');
      const hasEnhancedLogging = content.includes('logDebug');
      const hasSafeColumns = content.includes("select('id, name'");
      console.log('   Has enhanced logging:', hasEnhancedLogging);
      console.log('   Uses safe columns:', hasSafeColumns);
    }
  } catch (error) {
    console.log('   File check error:', error.message);
  }
  
  // Test 3: Check client component
  console.log('\n3. Checking client component...');
  try {
    const fs = await import('fs');
    const path = await import('path');
    
    const clientComponentPath = 'client/src/pages/01900-procurement/components/01900-scope-of-work.js';
    const exists = fs.existsSync(clientComponentPath);
    console.log('   Client component exists:', exists);
    
    if (exists) {
      const content = fs.readFileSync(clientComponentPath, 'utf8');
      const hasEnhancedFetch = content.includes('🔍 Fetching projects from API');
      const hasErrorHandling = content.includes('catch (error)');
      console.log('   Has enhanced fetch logging:', hasEnhancedFetch);
      console.log('   Has error handling:', hasErrorHandling);
    }
  } catch (error) {
    console.log('   Client component check error:', error.message);
  }
  
  console.log('\n=== Debug Complete ===');
}

// Run the debug script
debugProjects().catch(console.error);
