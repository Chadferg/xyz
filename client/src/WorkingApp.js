import React from 'react';
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Outlet,
  useNavigate,
} from "react-router-dom";

// Import the real HomePage but we'll simplify it
import HomePage from "./pages/00100-home/components/00100-HomePage.js";

// Simple Layout component that mimics the real Layout
const WorkingLayout = ({ children }) => {
  const navigate = useNavigate();
  
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      position: 'relative',
      backgroundColor: 'transparent',
      zIndex: 1,
      overflow: 'auto'
    }}>
      {/* Simple hamburger menu button */}
      <button 
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 2147483647,
          background: '#fff',
          border: 'none',
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
          fontSize: '20px'
        }}
        onClick={() => alert('Menu clicked!')}
      >
        ☰
      </button>
      
      {children}
      <Outlet />
    </div>
  );
};

const WorkingApp = () => {
  return (
    <Router
      basename="/"
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route path="/" element={<WorkingLayout />}>
          <Route index element={<HomePage />} />
          <Route path="home" element={<HomePage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default WorkingApp;
