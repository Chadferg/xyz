/**
 * Browser Debug Script for Project Data Flow
 * This script can be run in the browser console to test project data fetching
 */

class ProjectDataDebugger {
  static async testProjectFetch() {
    console.log('=== Browser Project Data Debug Test ===');
    
    try {
      console.log('1. Testing fetch API availability...');
      if (typeof fetch === 'undefined') {
        console.error('❌ Fetch API not available');
        return;
      }
      console.log('✅ Fetch API available');
      
      console.log('2. Testing API endpoint accessibility...');
      const startTime = performance.now();
      const response = await fetch('/api/projects', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const fetchTime = performance.now() - startTime;
      
      console.log('✅ API request completed in', fetchTime.toFixed(2), 'ms');
      console.log('   Status:', response.status);
      console.log('   OK:', response.ok);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error Response:', errorText);
        return;
      }
      
      console.log('3. Parsing JSON response...');
      const data = await response.json();
      console.log('✅ JSON parsed successfully');
      console.log('   Data type:', typeof data);
      console.log('   Data length:', data?.length || 0);
      console.log('   Sample data:', data ? data.slice(0, 3) : 'No data');
      
      if (data && Array.isArray(data) && data.length > 0) {
        console.log('✅ Project data flow test PASSED');
        console.log('   Projects available:', data.length);
        console.log('   First project:', data[0]);
      } else {
        console.warn('⚠️  No project data received');
      }
      
    } catch (error) {
      console.error('❌ Project fetch test failed:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      if (error instanceof TypeError) {
        console.error('❌ Network error - check if API server is running');
      }
    }
    
    console.log('=== Debug Test Complete ===');
  }
  
  static async testComponentState() {
    console.log('=== Component State Debug Test ===');
    
    // Try to access React component state if possible
    try {
      // This is a simplified check - in reality, we'd need to access the actual component
      console.log('Checking for React component state...');
      
      // Look for global React state or component mounts
      const reactRoots = document.querySelectorAll('[data-reactroot]');
      console.log('React roots found:', reactRoots.length);
      
      // Check if the scope of work component might be mounted
      const scopeOfWorkElement = document.querySelector('.scope-of-work-page, .scope-of-work-modal');
      if (scopeOfWorkElement) {
        console.log('✅ Scope of Work component appears to be mounted');
      } else {
        console.warn('⚠️  Scope of Work component not found in DOM');
      }
      
    } catch (error) {
      console.log('Component state check completed');
    }
    
    console.log('=== Component State Debug Complete ===');
  }
  
  static async runAllTests() {
    await this.testProjectFetch();
    await this.testComponentState();
  }
}

// Make it available globally for browser console access
window.ProjectDataDebugger = ProjectDataDebugger;

// Auto-run tests if requested
window.debugProjects = () => ProjectDataDebugger.runAllTests();

console.log('Project Data Debugger loaded. Use ProjectDataDebugger.runAllTests() or debugProjects() to run tests.');

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProjectDataDebugger;
}
