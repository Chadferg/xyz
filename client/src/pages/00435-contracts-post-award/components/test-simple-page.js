import React, { useState, useEffect } from "react";

const TestSimplePage = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    console.log("TestSimplePage: Component mounted");
    setIsLoaded(true);
  }, []);

  console.log("TestSimplePage: Rendering component");

  if (!isLoaded) {
    return <div>Loading test page...</div>;
  }

  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h1>Test Page - Basic Render</h1>
      <p>If you can see this, the basic React component structure is working.</p>
      <button onClick={() => console.log("Test button clicked")}>
        Test Button
      </button>
    </div>
  );
};

export default TestSimplePage;
