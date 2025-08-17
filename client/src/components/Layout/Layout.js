import React, { createContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AccordionComponent } from '@modules/accordion/00200-accordion-component.js';
import settingsManager from '@common/js/ui/00200-ui-display-settings.js';
import Notification from '../notifications/Notification.js';
import './Layout.css';

// Create the NavigateContext
export const NavigateContext = createContext(null);

const Layout = ({ children }) => {
  // Get the navigate function from React Router
  const navigate = useNavigate();
  
  // Add comprehensive logging for debugging
  console.log('[Layout] Layout component rendering');
  console.log('[Layout] Navigate function available:', typeof navigate === 'function');
  console.log('[Layout] Current window location:', {
    href: window.location.href,
    pathname: window.location.pathname,
    hash: window.location.hash
  });
  
  // Track navigation events
  React.useEffect(() => {
    console.log('[Layout] Layout component mounted');
    
    const handleLocationChange = () => {
      console.log('[Layout] Location changed event:', {
        href: window.location.href,
        pathname: window.location.pathname,
        hash: window.location.hash,
        timestamp: new Date().toISOString()
      });
    };
    
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    
    return () => {
      console.log('[Layout] Layout component unmounting');
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Provide the navigate function at the layout level

  const handleDeveloperAccess = useCallback(() => {
      console.log("[Layout] Developer access button clicked: Navigating to IT Organization and Sector Management page.");
      console.log("[Layout] Current location before navigation:", window.location.href);
    if (navigate) {
      console.log("[Layout] Calling navigate function with '/information-technology/sector-management'");
      navigate('/information-technology/sector-management');
      console.log("[Layout] Navigate function called, new location should be:", window.location.href);
    } else {
      console.log("[Layout] ERROR: navigate function is not available");
    }
  }, [navigate]);

  return (
    <NavigateContext.Provider value={navigate}>
      <div className="layout-container"> {/* Removed inline styles */}
        <Notification />
        <AccordionComponent settingsManager={settingsManager} />
        {children}
      </div>
    </NavigateContext.Provider>
  );
};

export default Layout;
