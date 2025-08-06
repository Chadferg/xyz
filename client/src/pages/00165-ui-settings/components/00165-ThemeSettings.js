/**
 * Theme Settings Component
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { environment } from '@common/js/config/00200-environment.js';
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { log } from "@common/js/other/00200-all-common.js";

const ThemeSettings = () => {
  const { t } = useTranslation('0165-settings');
  const [themes, setThemes] = useState([]);
  const [currentTheme, setCurrentTheme] = useState(localStorage.getItem('userTheme') || 'Default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to get API URL
  const getApiUrl = (endpoint) => {
    const baseUrl = environment.apiHost.replace(/\/$/, '');
    const cleanEndpoint = endpoint.replace(/^\//, '');
    const prefix = environment.isLocal ? '/api/' : '/';
    return `${baseUrl}${prefix}${cleanEndpoint}`;
  };

  // Function to fetch and display themes
  const loadThemes = async () => {
    try {
      log("🔄 [Theme Settings] Loading themes...");
      log("📍 [Theme Settings] API Host:", environment.apiHost);
      log("📍 [Theme Settings] Is Local:", environment.isLocal);
      log("📍 [Theme Settings] Current Location:", {
        href: window.location.href,
        hostname: window.location.hostname,
        origin: window.location.origin
      });

      const url = getApiUrl('list-theme-folders');
      log("📍 [Theme Settings] Fetching from URL:", url);

      const response = await fetch(url);
      log("📍 [Theme Settings] Response status:", response.status);
      log("📍 [Theme Settings] Response headers:", Object.fromEntries([...response.headers]));

      if (!response.ok) {
        const errorText = await response.text();
        log("❌ [Theme Settings] Response not OK:", {
          status: response.status,
          statusText: response.statusText,
          errorText
        });
        throw new Error(`Failed to fetch themes: ${response.status} ${response.statusText}\n${errorText}`);
      }

      const themeData = await response.json();
      log("📋 [Theme Settings] Received themes:", themeData);
      setThemes(themeData);
      setLoading(false);
      log("✅ [Theme Settings] Themes loaded successfully");
    } catch (error) {
      log("❌ [Theme Settings] Error loading themes:", error);
      log("❌ [Theme Settings] Error stack:", error.stack);
      setError(t('theme.error.load', { message: error.message }));
      setLoading(false);
    }
  };

  // Function to save theme
  const saveTheme = async (theme) => {
    try {
      log("🔄 [Theme Settings] Saving theme:", theme);
      log("📍 [Theme Settings] API Host:", environment.apiHost);

      const url = getApiUrl('apply-theme');
      log("📍 [Theme Settings] Posting to URL:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ theme }),
      });

      log("📍 [Theme Settings] Response status:", response.status);
      log("📍 [Theme Settings] Response headers:", Object.fromEntries([...response.headers]));

      if (!response.ok) {
        const errorText = await response.text();
        log("❌ [Theme Settings] Response not OK:", {
          status: response.status,
          statusText: response.statusText,
          errorText
        });
        throw new Error(`Failed to save theme: ${response.status} ${response.statusText}\n${errorText}`);
      }

      localStorage.setItem("userTheme", theme);
      log("✅ [Theme Settings] Theme saved to localStorage");
      
      alert(t('theme.success'));
      window.location.reload();
      log("✅ [Theme Settings] Theme saved successfully");
    } catch (error) {
      log("❌ [Theme Settings] Failed to save theme:", error);
      log("❌ [Theme Settings] Error stack:", error.stack);
      setError(t('theme.error.save', { message: error.message }));
    }
  };

  // Initialize settings and load themes on component mount
  useEffect(() => {
    const init = async () => {
      try {
        // Initialize settings manager if not already initialized
        if (!settingsManager.isInitialized) {
          await settingsManager.initialize();
        }
        await loadThemes();
      } catch (error) {
        log("❌ [Theme Settings] Error during initialization:", error);
        setError("Failed to initialize settings. Please refresh and try again.");
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleThemeChange = (theme) => {
    setCurrentTheme(theme);
  };

  const handleKeyDown = (event, theme) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleThemeChange(theme);
    }
  };

  const handleSave = () => {
    saveTheme(currentTheme);
  };

  const handleReset = () => {
    log("🔄 [Theme Settings] Resetting theme to Default");
    setCurrentTheme('Default');
    saveTheme('Default');
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Navigation Accordion */}
      <AccordionComponent settingsManager={settingsManager} />

      {/* Main Content */}
      <div className="content-wrapper">
        <div className="main-content">
          <div className="container">
            <div className="header">
              <h1>{t('theme.title')}</h1>
            </div>
            <div className="content">
              <button type="button" className="btn refresh-button" onClick={loadThemes}>
                {t('theme.refresh')}
              </button>
              <div 
                className="theme-grid"
                role="radiogroup"
                aria-label={t('theme.title')}
              >
                {themes.map((theme) => (
                  <div 
                    key={theme.path}
                    className={`theme-option ${theme.isSubFolder ? 'sub-folder' : ''} ${currentTheme === theme.path ? 'selected' : ''}`}
                    onClick={() => handleThemeChange(theme.path)}
                    onKeyDown={(e) => handleKeyDown(e, theme.path)}
                    role="radio"
                    aria-checked={currentTheme === theme.path}
                    tabIndex={0}
                  >
                  <label htmlFor={theme.path}>{theme.name}</label>
                  <input
                    type="radio"
                    name="theme"
                    id={theme.path}
                    value={theme.path}
                    checked={currentTheme === theme.path}
                    onChange={() => handleThemeChange(theme.path)}
                    aria-label={`${t('theme.select')} ${theme.name}`}
                  />
                  </div>
                ))}
              </div>
              <div className="buttons">
                <button type="button" className="btn btn-reset" onClick={handleReset}>
                  {t('theme.reset')}
                </button>
                <button type="button" className="btn btn-save" onClick={handleSave}>
                  {t('theme.save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSettings;
