import React from 'react';
import {
  BrowserRouter as Router,
  Route,
  Routes,
} from "react-router-dom";

// Simple HomePage component for testing
const SimpleHomePage = () => {
  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#e8f4fd',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#333',
      fontSize: '1.5rem',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1>CONSTRUCT.AI - Router Test</h1>
        <p>Router is working! This is the home page.</p>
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
          onClick={() => alert('Router app is working!')}
        >
          Router Test Button
        </button>
      </div>
    </div>
  );
};

const RouterApp = () => {
  return (
    <Router
      basename="/"
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route path="/" element={<SimpleHomePage />} />
        <Route path="/home" element={<SimpleHomePage />} />
        <Route path="*" element={<SimpleHomePage />} />
      </Routes>
    </Router>
  );
};

export default RouterApp;
