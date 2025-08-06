import React, { useState, useEffect } => "react";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import sectorConfig from "@common/js/config/00200-sector-config.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";

// Import page-specific CSS
import "../../../common/css/pages/30070-intellectual-property/30070-intellectual-property-style.css";

const 30070-intellectual-propertyPage = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  useEffect(() => {
    document.title = "Intellectual Property";
    const init = async () => {
      try {
        await sectorConfig.initialize();
        await organizationConfig.initialize();
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
      } catch (error) {
        console.error("Error during initialization:", error);
      }
    };
    init();
  }, []);

  const backgroundImagePath = getThemedImagePath('30070.png'); // Assuming a default image based on prefix

  return (
    <div
      className="30070-intellectual-property-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%'
      }}
    >
      <div className="content-wrapper">
        <div className="main-content">
          <h1>Intellectual Property</h1>
          <p>This is the Intellectual Property page content.</p>
          {/* Add your page-specific content here */}
        </div>
      </div>
    </div>
  );
};

export default 30070-intellectual-propertyPage;
