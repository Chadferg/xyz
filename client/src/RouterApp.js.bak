import React from 'react';
import {
  BrowserRouter as Router,
  Route,
  Routes,
} from "react-router-dom";
import { NotificationProvider } from './common/js/hooks/useNotification.js';
import Layout from './components/Layout/Layout.js';

// Import the Enhanced Contributor Hub page
const ContributorHubPage = React.lazy(() => import('./pages/00180-contributor-hub/00180-enhanced-contributor-hub-page'));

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
        <div style={{ marginTop: '20px' }}>
          <a 
            href="/00180-contributor-hub"
            style={{
              color: '#007bff',
              textDecoration: 'none',
              fontSize: '1.2rem'
            }}
          >
            🎯 Go to Contributor Hub
          </a>
        </div>
      </div>
    </div>
  );
};

const RouterApp = () => {
  return (
    <NotificationProvider>
      <Router
        basename="/"
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Layout>
          <React.Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/" element={<SimpleHomePage />} />
              <Route path="/home" element={<SimpleHomePage />} />
              <Route path="/00180-contributor-hub" element={<ContributorHubPage />} />
              <Route path="*" element={<SimpleHomePage />} />
            </Routes>
          </React.Suspense>
        </Layout>
      </Router>
    </NotificationProvider>
  );
};

export default RouterApp;
