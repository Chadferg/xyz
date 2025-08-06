import React, { useState, useEffect } => "react";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import sectorConfig from "@common/js/config/00200-sector-config.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";

// Import page-specific CSS
import "../../../common/css/pages/30020-corporate-and-ma-support/30020-corporate-and-ma-support-style.css";

const 30020-corporate-and-ma-supportPage = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  useEffect(() => {
    document.title = "Corporate and M&A support";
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

  const backgroundImagePath = getThemedImagePath('30020.png'); // Assuming a default image based on prefix

  return (
    <div
      className="30020-corporate-and-ma-support-page page-background"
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
          <h1>Corporate and M&A support</h1>
          <p>This is the Corporate and M&A support page content.</p>
          {/* Add your page-specific content here */}
        </div>
      </div>
    </div>
  );
};

export default 30020-corporate-and-ma-supportPage;
