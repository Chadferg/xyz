import React from 'react';

const TestApp = () => {
  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#ff0000',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontSize: '2rem',
      fontWeight: 'bold'
    }}>
      <div>
        <h1>TEST APP IS WORKING!</h1>
        <p>If you can see this, React is mounting correctly.</p>
        <button onClick={() => alert('Button clicked!')}>
          Click me to test JavaScript
        </button>
      </div>
    </div>
  );
};

export default TestApp;
