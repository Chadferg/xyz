import React, { createContext, useCallback } from 'react';
import { AccordionComponent } from '@modules/accordion/00200-accordion-component.js';
import settingsManager from '@common/js/ui/00200-ui-display-settings.js';
import Notification from '../notifications/Notification.js';
import './Layout.css';

// Create the NavigateContext
export const NavigateContext = createContext(null);

const Layout = ({ children, navigate }) => {
  // Provide the navigate function at the layout level

  const handleDeveloperAccess = useCallback(() => {
      console.log("Developer access button clicked: Navigating to IT Organization and Sector Management page.");
    if (navigate) {
      navigate('/information-technology/sector-management');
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
