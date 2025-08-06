import React from 'react';
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Outlet,
} from "react-router-dom";

// Simple Layout component for testing
const SimpleLayout = ({ children }) => {
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      position: 'relative',
      backgroundColor: '#f8f9fa',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#007bff',
        color: 'white',
        padding: '10px 20px',
        fontSize: '1.2rem',
        fontWeight: 'bold'
      }}>
        CONSTRUCT.AI - Layout Test
      </div>
      
      {/* Content Area */}
      <div style={{
        flex: 1,
        padding: '20px',
        overflow: 'auto'
      }}>
        {children}
        <Outlet />
      </div>
      
      {/* Footer */}
      <div style={{
        backgroundColor: '#6c757d',
        color: 'white',
        padding: '10px 20px',
        textAlign: 'center',
        fontSize: '0.9rem'
      }}>
        Layout component is working
      </div>
    </div>
  );
};

// Simple HomePage component for testing
const SimpleHomePage = () => {
  return (
    <div style={{
      textAlign: 'center',
      padding: '40px'
    }}>
      <h1>Home Page with Layout</h1>
      <p>This page is rendered inside the Layout component.</p>
      <button 
        style={{
          padding: '10px 20px',
          fontSize: '1rem',
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
        onClick={() => alert('Layout app is working!')}
      >
        Layout Test Button
      </button>
    </div>
  );
};

const LayoutApp = () => {
  return (
    <Router
      basename="/"
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route path="/" element={<SimpleLayout />}>
          <Route index element={<SimpleHomePage />} />
          <Route path="home" element={<SimpleHomePage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default LayoutApp;
