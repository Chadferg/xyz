/**
 * Language Settings Component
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
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { log } from "@common/js/other/00200-all-common.js";

const LanguageSettings = () => {
  const { t } = useTranslation('0165-settings');
  const [currentLanguage, setCurrentLanguage] = useState(localStorage.getItem('userLanguage') || 'en');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'ar', name: 'Arabic (العربية)' },
    { code: 'de', name: 'German (Deutsch)' },
    { code: 'es', name: 'Spanish (Español)' },
    { code: 'fr', name: 'French (Français)' },
    { code: 'pt', name: 'Portuguese (Português)' },
    { code: 'sw', name: 'Swahili (Kiswahili)' },
    { code: 'xh', name: 'Xhosa (isiXhosa)' },
    { code: 'zu', name: 'Zulu (isiZulu)' }
  ];

  // Initialize settings on component mount
  useEffect(() => {
    const init = async () => {
      try {
        // Initialize settings manager if not already initialized
        if (!settingsManager.isInitialized) {
          await settingsManager.initialize();
        }
        setLoading(false);
      } catch (error) {
        log("❌ [Language Settings] Error during initialization:", error);
        setError("Failed to initialize settings. Please refresh and try again.");
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleLanguageChange = (lang) => {
    setCurrentLanguage(lang);
  };

  const handleKeyDown = (event, lang) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleLanguageChange(lang);
    }
  };

  const saveLanguage = async (lang) => {
    try {
      log("🔄 [Language Settings] Saving language:", lang);
      
      const rtlLanguages = ['ar'];
      const isRTL = rtlLanguages.includes(lang);

      // Update storage and DOM
      localStorage.setItem('userLanguage', lang);
      document.documentElement.lang = lang;
      document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
      
      // Update RTL class
      if (isRTL) {
        document.body.classList.add('rtl');
      } else {
        document.body.classList.remove('rtl');
      }

      alert(t('language.success'));
      window.location.reload();
      log("✅ [Language Settings] Language saved successfully");
    } catch (error) {
      log("❌ [Language Settings] Failed to save language:", error);
      log("❌ [Language Settings] Error stack:", error.stack);
      setError(t('language.error.save', { message: error.message }));
    }
  };

  const handleSave = () => {
    saveLanguage(currentLanguage);
  };

  const handleReset = () => {
    log("🔄 [Language Settings] Resetting language to English");
    setCurrentLanguage('en');
    saveLanguage('en');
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
              <h1>{t('language.title')}</h1>
            </div>
            <div className="content">
              <div 
                className="language-grid"
                role="radiogroup"
                aria-label={t('language.title')}
              >
                {languages.map((lang) => (
                  <div 
                    key={lang.code}
                    className={`language-option ${currentLanguage === lang.code ? 'selected' : ''}`}
                    onClick={() => handleLanguageChange(lang.code)}
                    onKeyDown={(e) => handleKeyDown(e, lang.code)}
                    role="radio"
                    aria-checked={currentLanguage === lang.code}
                    tabIndex={0}
                  >
                    <label htmlFor={lang.code}>{lang.name}</label>
                    <input
                      type="radio"
                      name="language"
                      id={lang.code}
                      value={lang.code}
                      checked={currentLanguage === lang.code}
                      onChange={() => handleLanguageChange(lang.code)}
                      aria-label={`${t('language.select')} ${lang.name}`}
                    />
                  </div>
                ))}
              </div>
              <div className="buttons">
                <button type="button" className="btn btn-reset" onClick={handleReset}>
                  {t('language.reset')}
                </button>
                <button type="button" className="btn btn-save" onClick={handleSave}>
                  {t('language.save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LanguageSettings;
