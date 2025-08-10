const http = require('http');

function test00435Page() {
  console.log('Testing 00435 Contracts Post-Award Page...');
  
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
      // Check if the page contains the expected elements
      const hasReactRoot = data.includes('id="root"');
      const hasPageClass = data.includes('contracts-post-award-page');
      const hasBackgroundImage = data.includes('00435.png');
      
      console.log('Page test results:');
      console.log('- Has React root:', hasReactRoot);
      console.log('- Has page class:', hasPageClass);
      console.log('- Has background image reference:', hasBackgroundImage);
      
      if (hasReactRoot && hasPageClass) {
        console.log('✓ Page structure is correct');
      } else {
        console.log('✗ Page structure issues detected');
      }
      
      // Also check the pre-award page for comparison
      test00425Page();
    });
  });
  
  req.on('error', (error) => {
    console.error('Error testing 00435 page:', error.message);
  });
  
  req.end();
}

function test00425Page() {
  console.log('\nTesting 00425 Contracts Pre-Award Page for comparison...');
  
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/contracts-pre-award',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      // Check if the page contains the expected elements
      const hasReactRoot = data.includes('id="root"');
      const hasPageClass = data.includes('contracts-pre-award-page');
      const hasBackgroundImage = data.includes('00425.png');
      
      console.log('00425 Page test results:');
      console.log('- Has React root:', hasReactRoot);
      console.log('- Has page class:', hasPageClass);
      console.log('- Has background image reference:', hasBackgroundImage);
      
      if (hasReactRoot && hasPageClass) {
        console.log('✓ 00425 Page structure is correct');
      } else {
        console.log('✗ 00425 Page structure issues detected');
      }
      
      console.log('\nTest completed!');
    });
  });
  
  req.on('error', (error) => {
    console.error('Error testing 00425 page:', error.message);
  });
  
  req.end();
}

// Run the test
test00435Page();
