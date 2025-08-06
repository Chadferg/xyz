import React, { createContext, useCallback } from 'react';
import { AccordionProvider } from '@modules/accordion/context/00200-accordion-context.js';
import { AccordionComponent } from '@modules/accordion/00200-accordion-component.js';
import settingsManager from '@common/js/ui/00200-ui-display-settings-fixed.js';
import './Layout.css';

// Create the NavigateContext
export const NavigateContext = createContext(null);

const Layout = ({ children, navigate }) => {
  // Provide the navigate function and accordion context at the layout level

  const handleDeveloperAccess = useCallback(() => {
      console.log("Developer access button clicked: Navigating to IT Organization and Sector Management page.");
    if (navigate) {
      navigate('/information-technology/sector-management');
    }
  }, [navigate]);

  return (
    <NavigateContext.Provider value={navigate}>
      <AccordionProvider>
        <div className="layout-container"> {/* Removed inline styles */}
          <AccordionComponent settingsManager={settingsManager} />
          {children}
          {/* Dev: IT Settings button removed per user request */}
        </div>
      </AccordionProvider>
    </NavigateContext.Provider>
  );
};

export default Layout;
