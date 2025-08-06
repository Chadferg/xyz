import i18next from 'i18next';
import Backend from 'i18next-http-backend';
import $ from 'jquery';
import jqueryI18next from 'jquery-i18next';
import { initReactI18next } from 'react-i18next';
import { getEnvironmentConfig } from "./00200-environment.js";
import { log } from "../other/00200-all-common.js";

// i18n configuration with support for multiple languages including RTL
const i18nConfig = {
  fallbackLng: "en",
  supportedLngs: ["en", "pt", "es", "fr", "ar", "zu", "xh", "sw", "de"],
  backend: {
    loadPath: "/public/locales/{{lng}}/{{ns}}.json",
  },
  ns: ["0165-ui-settings", "0200-accordion"],
  defaultNS: "0165-ui-settings",
  keySeparator: ".",
  nsSeparator: ":",
  debug: true,
  initImmediate: false,
};

// Track initialization state to prevent multiple calls
let isInitializing = false;

// Initialize i18next with jQuery integration
async function initializeI18n(options = {}) {
  // Return if already initialized
  if (i18next.isInitialized) {
    log("ℹ️ [i18n] Already initialized, skipping");
    return i18next;
  }
  
  // Prevent multiple simultaneous initializations
  if (isInitializing) {
    log("ℹ️ [i18n] Initialization already in progress, waiting...");
    // Wait for current initialization to complete
    while (isInitializing) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return i18next;
  }
  
  isInitializing = true;
  log("🔄 [i18n] Starting initialization...");

  try {
    // Get stored language
    const storedLanguage = localStorage.getItem("userLanguage");
    log("🔄 [i18n] Stored language:", storedLanguage);

    log("🔄 [i18n] Initializing i18next...", {
      defaultConfig: i18nConfig,
      pageOptions: options,
      mergedConfig: {
        ...i18nConfig,
        lng: storedLanguage || i18nConfig.fallbackLng,
        initImmediate: false,
        ...options,
      },
    });

    // Initialize i18next with absolute paths
    log("🔄 [i18n] Initializing i18next...");
    // Determine namespaces: Use options.ns if provided (even if empty), otherwise use defaults from i18nConfig
    const namespacesToUse = options.hasOwnProperty('ns') ? options.ns : i18nConfig.ns;

    const initPromise = i18next
      .use(Backend)
      .use(initReactI18next)
      .init({
      ...i18nConfig, // Spread defaults first
      ...options,    // Spread page-specific options (overrides defaults like debug, etc.)
      ns: namespacesToUse, // Explicitly set namespaces based on logic above
      lng: storedLanguage || i18nConfig.fallbackLng,
      initImmediate: false,
      // Note: Removed spreading options again here as ns is now explicitly set
    });

    // Wait for initialization
    await initPromise;

    // Verify initialization
    if (!i18next.isInitialized) {
      log("❌ [i18n] i18next failed to initialize");
      throw new Error("i18next failed to initialize");
    }

    // Load required namespaces (use the same logic as for init)
    // Check if namespacesToUse is defined and has length before loading
    log("🔄 [i18n] Loading required namespaces:", namespacesToUse);
    if (namespacesToUse && namespacesToUse.length > 0) {
      await i18next.loadNamespaces(namespacesToUse);
    } else {
      log("ℹ️ [i18n] No specific namespaces requested for loading.");
    }

    // Always verify translations for debugging
    log("🔄 [i18n] Verifying translations...");
    log("📦 [i18n] All loaded resources:", i18next.store.data);

    const currentLangResources = i18next.store.data[i18next.language];
    log("🌍 [i18n] Current language resources:", currentLangResources);

    // Only verify accordion translations if accordion namespace is being used
    // Use the correct variable 'namespacesToUse' here
    if (namespacesToUse && namespacesToUse.includes("0200-accordion")) {
      log("🎯 [i18n] Verifying accordion translations...");
      const accordionTranslations = i18next.getResourceBundle(
        i18next.language,
        "0200-accordion"
      );
      log(
        "📚 [i18n] Accordion translations loaded:",
        accordionTranslations
      );
    }

    log("✅ [i18n] i18next initialized with config:", {
      language: i18next.language,
      namespaces: i18next.options.ns,
      defaultNS: i18next.options.defaultNS,
      loadPath: i18next.options.backend.loadPath,
    });

    // Initialize jquery-i18next
    log("🔄 [i18n] Initializing jquery-i18next...");
    jqueryI18next.init(i18next, $, {
      useOptionsAttr: true,
      parseDefaultValueFromContent: false,
    });
    log("✅ [i18n] jquery-i18next initialized");

    // Handle RTL languages
    const rtlLanguages = ["ar"];
    const isRTL = rtlLanguages.includes(i18next.language);
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = i18next.language;
    log("✅ [i18n] RTL settings applied:", {
      isRTL,
      language: i18next.language,
    });

    // Add RTL class if needed
    if (isRTL) {
      $("body").addClass("rtl");
    } else {
      $("body").removeClass("rtl");
    }

    // Trigger initial translation
    log("🔄 [i18n] Applying initial translations...");
    $("body").localize();
    log("✅ [i18n] Initial translations applied");

    return i18next;
  } catch (error) {
    log("❌ [i18n] Initialization error:", error);
    throw error;
  } finally {
    isInitializing = false;
  }
}

// Handle language change with RTL support
async function changeLanguage(lng) {
  log("🔄 [i18n] Changing language to:", lng);
  const rtlLanguages = ["ar"];
  const isRTL = rtlLanguages.includes(lng);

  try {
    // Update storage before reload
    localStorage.setItem("userLanguage", lng);

    // Update document settings
    document.documentElement.lang = lng;
    document.documentElement.dir = isRTL ? "rtl" : "ltr";

    if (isRTL) {
      $("body").addClass("rtl");
    } else {
      $("body").removeClass("rtl");
    }

    log("✅ [i18n] Language settings updated, reloading page...");

    // Reload page to load new language translations
    window.location.reload();
  } catch (error) {
    log("❌ [i18n] Error changing language:", error);
    throw error;
  }
}

// Export functions for use in other modules
export { initializeI18n, changeLanguage };
