/**
 * @fileoverview UI Display Settings Manager
 * Manages UI display settings, themes, and visual configurations
 */

import { defaultMockSettings } from './00200-ui-display-defaults.js';
import { getSupabase } from '../auth/00175-supabase-client.js';
import organizationConfig from '../config/00200-organization-config.js';
import sectorConfig from '../config/00200-sector-config.js';

class UIDisplaySettingsManager {
    constructor() {
        this.initialized = false;
        this.settings = new Map();
        this.theme = 'light';
        this.language = 'en';
        this.displayOptions = new Map();
        this.eventListeners = new Map();
    }

    /**
     * Initialize the UI Display Settings Manager
     * @returns {Promise<void>}
     */
    async initialize() {
        if (this.initialized) {
            console.log('UIDisplaySettingsManager already initialized');
            return;
        }

        try {
            // Load settings from database or use defaults
            await this.loadSettings();
            
            // Initialize theme
            await this.initializeTheme();
            
            // Initialize display options
            await this.initializeDisplayOptions();
            
            this.initialized = true;
            console.log('UIDisplaySettingsManager initialized successfully');
            
            // Dispatch initialization event
            this.dispatchEvent('initialized', { manager: this });
            
        } catch (error) {
            console.error('Error initializing UIDisplaySettingsManager:', error);
            // Use fallback settings
            await this.loadFallbackSettings();
            this.initialized = true;
        }
    }

    /**
     * Load settings from database
     * @returns {Promise<void>}
     */
    async loadSettings() {
        try {
            const supabase = await getSupabase();
            const { data, error } = await supabase
                .from('ui_display_settings')
                .select('*');

            if (error && error.code !== 'PGRST116') { // PGRST116 = table doesn't exist
                throw error;
            }

            this.settings.clear();
            
            if (data && data.length > 0) {
                for (const setting of data) {
                    this.settings.set(setting.setting_key, {
                        value: setting.value,
                        type: setting.type || 'string',
                        scope: setting.scope || 'global',
                        metadata: setting.metadata || {},
                        updated_at: setting.updated_at
                    });
                }
                console.log('UI display settings loaded from database');
            } else {
                console.log('No UI display settings found in database, using defaults');
                await this.loadFallbackSettings();
            }

        } catch (error) {
            console.warn('Error loading UI display settings from database:', error);
            await this.loadFallbackSettings();
        }
    }

    /**
     * Load fallback settings when database is unavailable
     * @returns {Promise<void>}
     */
    async loadFallbackSettings() {
        try {
            // Load default mock settings
            for (const mockSetting of defaultMockSettings) {
                this.settings.set(`option_${mockSetting.option_id}`, {
                    value: mockSetting.is_visible,
                    type: 'boolean',
                    scope: 'accordion',
                    metadata: {
                        parent_id: mockSetting.parent_id,
                        option_id: mockSetting.option_id
                    }
                });
            }

            // Set default theme and language
            this.settings.set('theme', {
                value: 'light',
                type: 'string',
                scope: 'global',
                metadata: {}
            });

            this.settings.set('language', {
                value: 'en',
                type: 'string',
                scope: 'global',
                metadata: {}
            });

            console.log('Fallback UI display settings loaded');
        } catch (error) {
            console.error('Error loading fallback settings:', error);
        }
    }

    /**
     * Initialize theme settings
     * @returns {Promise<void>}
     */
    async initializeTheme() {
        try {
            const themeSetting = this.settings.get('theme');
            this.theme = themeSetting ? themeSetting.value : 'light';
            
            // Apply theme to document
            document.documentElement.setAttribute('data-theme', this.theme);
            
            console.log(`Theme initialized: ${this.theme}`);
        } catch (error) {
            console.error('Error initializing theme:', error);
            this.theme = 'light';
            document.documentElement.setAttribute('data-theme', 'light');
        }
    }

    /**
     * Initialize display options
     * @returns {Promise<void>}
     */
    async initializeDisplayOptions() {
        try {
            // Initialize accordion display options
            const accordionSettings = Array.from(this.settings.entries())
                .filter(([key, setting]) => key && typeof key === 'string' && key.startsWith('option_'))
                .map(([key, setting]) => ({
                    key,
                    ...setting
                }));

            for (const setting of accordionSettings) {
                this.displayOptions.set(setting.key, setting.value);
            }

            console.log('Display options initialized');
        } catch (error) {
            console.error('Error initializing display options:', error);
        }
    }

    /**
     * Get a setting value
     * @param {string} key - Setting key
     * @param {*} defaultValue - Default value if setting not found
     * @returns {*} Setting value
     */
    getSetting(key, defaultValue = null) {
        const setting = this.settings.get(key);
        return setting ? setting.value : defaultValue;
    }

    /**
     * Set a setting value
     * @param {string} key - Setting key
     * @param {*} value - Setting value
     * @param {string} type - Setting type
     * @param {string} scope - Setting scope
     * @returns {Promise<void>}
     */
    async setSetting(key, value, type = 'string', scope = 'global') {
        try {
            // Update local settings
            this.settings.set(key, {
                value,
                type,
                scope,
                metadata: this.settings.get(key)?.metadata || {},
                updated_at: new Date().toISOString()
            });

            // Update database
            await this.saveSetting(key, value, type, scope);

            // Apply setting if it's a special setting
            await this.applySpecialSetting(key, value);

            // Dispatch change event
            this.dispatchEvent('settingChanged', { key, value, type, scope });

        } catch (error) {
            console.error(`Error setting ${key}:`, error);
        }
    }

    /**
     * Save setting to database
     * @param {string} key - Setting key
     * @param {*} value - Setting value
     * @param {string} type - Setting type
     * @param {string} scope - Setting scope
     * @returns {Promise<void>}
     */
    async saveSetting(key, value, type, scope) {
        try {
            const supabase = await getSupabase();
            const { error } = await supabase
                .from('ui_display_settings')
                .upsert([{
                    setting_key: key,
                    value: value,
                    type: type,
                    scope: scope,
                    updated_at: new Date().toISOString()
                }]);

            if (error) {
                console.warn(`Could not save setting ${key} to database:`, error);
                // Continue without database save
            }
        } catch (error) {
            console.warn(`Could not save setting ${key} to database:`, error);
            // Continue without database save
        }
    }

    /**
     * Apply special settings that require immediate action
     * @param {string} key - Setting key
     * @param {*} value - Setting value
     * @returns {Promise<void>}
     */
    async applySpecialSetting(key, value) {
        try {
            switch (key) {
                case 'theme':
                    this.theme = value;
                    document.documentElement.setAttribute('data-theme', value);
                    break;
                case 'language':
                    this.language = value;
                    // Could trigger language change event here
                    break;
                default:
                    // Handle accordion options
                    if (key.startsWith('option_')) {
                        this.displayOptions.set(key, value);
                    }
                    break;
            }
        } catch (error) {
            console.error(`Error applying special setting ${key}:`, error);
        }
    }

    /**
     * Get all settings
     * @returns {Array} Array of all settings
     */
    getAllSettings() {
        return Array.from(this.settings.entries()).map(([key, setting]) => ({
            key,
            ...setting
        }));
    }

    /**
     * Get settings by scope
     * @param {string} scope - Setting scope
     * @returns {Array} Array of settings for the scope
     */
    getSettingsByScope(scope) {
        return Array.from(this.settings.entries())
            .filter(([_, setting]) => setting.scope === scope)
            .map(([key, setting]) => ({
                key,
                ...setting
            }));
    }

    /**
     * Get display options for accordion
     * @returns {Map} Display options map
     */
    getDisplayOptions() {
        return this.displayOptions;
    }

    /**
     * Check if an accordion option is visible
     * @param {number} optionId - Option ID
     * @returns {boolean} True if visible
     */
    isOptionVisible(optionId) {
        const key = `option_${optionId}`;
        return this.displayOptions.get(key) !== false;
    }

    /**
     * Set accordion option visibility
     * @param {number} optionId - Option ID
     * @param {boolean} visible - Visibility state
     * @returns {Promise<void>}
     */
    async setOptionVisibility(optionId, visible) {
        const key = `option_${optionId}`;
        await this.setSetting(key, visible, 'boolean', 'accordion');
    }

    /**
     * Get current theme
     * @returns {string} Current theme
     */
    getTheme() {
        return this.theme;
    }

    /**
     * Set theme
     * @param {string} theme - Theme name
     * @returns {Promise<void>}
     */
    async setTheme(theme) {
        await this.setSetting('theme', theme, 'string', 'global');
    }

    /**
     * Get current language
     * @returns {string} Current language
     */
    getLanguage() {
        return this.language;
    }

    /**
     * Set language
     * @param {string} language - Language code
     * @returns {Promise<void>}
     */
    async setLanguage(language) {
        await this.setSetting('language', language, 'string', 'global');
    }

    /**
     * Refresh settings from database
     * @returns {Promise<void>}
     */
    async refresh() {
        try {
            await this.loadSettings();
            await this.initializeTheme();
            await this.initializeDisplayOptions();
            
            this.dispatchEvent('refreshed', { manager: this });
            console.log('UI display settings refreshed');
        } catch (error) {
            console.error('Error refreshing UI display settings:', error);
        }
    }

    /**
     * Reset settings to defaults
     * @returns {Promise<void>}
     */
    async resetToDefaults() {
        try {
            this.settings.clear();
            this.displayOptions.clear();
            
            await this.loadFallbackSettings();
            await this.initializeTheme();
            await this.initializeDisplayOptions();
            
            this.dispatchEvent('reset', { manager: this });
            console.log('UI display settings reset to defaults');
        } catch (error) {
            console.error('Error resetting UI display settings:', error);
        }
    }

    /**
     * Add event listener
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     */
    addEventListener(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }

    /**
     * Remove event listener
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     */
    removeEventListener(event, callback) {
        if (this.eventListeners.has(event)) {
            const listeners = this.eventListeners.get(event);
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }

    /**
     * Dispatch event to listeners
     * @param {string} event - Event name
     * @param {*} data - Event data
     */
    dispatchEvent(event, data) {
        if (this.eventListeners.has(event)) {
            const listeners = this.eventListeners.get(event);
            for (const listener of listeners) {
                try {
                    listener(data);
                } catch (error) {
                    console.error(`Error in event listener for ${event}:`, error);
                }
            }
        }
    }

    /**
     * Get organization-specific settings
     * @returns {Object} Organization-specific settings
     */
    getOrganizationSettings() {
        try {
            const activeOrg = organizationConfig.getActiveOrganization();
            const orgName = activeOrg && activeOrg.length > 0 ? activeOrg[0].organization_name : 'default';
            
            return {
                organizationName: orgName,
                theme: this.getTheme(),
                language: this.getLanguage(),
                displayOptions: Object.fromEntries(this.displayOptions)
            };
        } catch (error) {
            console.error('Error getting organization settings:', error);
            return {
                organizationName: 'default',
                theme: this.getTheme(),
                language: this.getLanguage(),
                displayOptions: {}
            };
        }
    }

    /**
     * Get sector-specific settings
     * @returns {Object} Sector-specific settings
     */
    getSectorSettings() {
        try {
            const activeSector = sectorConfig.getActiveSector();
            const sectorName = activeSector && activeSector.length > 0 ? activeSector[0].sector_name : 'default';
            
            return {
                sectorName: sectorName,
                theme: this.getTheme(),
                language: this.getLanguage(),
                displayOptions: Object.fromEntries(this.displayOptions)
            };
        } catch (error) {
            console.error('Error getting sector settings:', error);
            return {
                sectorName: 'default',
                theme: this.getTheme(),
                language: this.getLanguage(),
                displayOptions: {}
            };
        }
    }

    /**
     * Get accordion sections for the accordion component
     * This method provides fallback accordion data when API is unavailable
     * @returns {Array} Array of accordion sections
     */
    getAccordionSections() {
        try {
            console.log('[UIDisplaySettingsManager] getAccordionSections called');
            
            // Return default EPCM accordion sections
            const defaultSections = [
                {
                    id: 'core-sections',
                    title: 'Core Sections',
                    visible: true,
                    links: [
                        { title: 'Home', url: '/home', id: 'home' },
                        { title: 'Administration', url: '/administration', id: 'administration' },
                        { title: 'UI Settings', url: '/ui-settings', id: 'ui-settings' }
                    ]
                },
                {
                    id: 'epcm-business',
                    title: 'EPCM Business Sections',
                    visible: true,
                    links: [
                        { title: 'Commercial', url: '/commercial', id: 'commercial' },
                        { title: 'Construction', url: '/construction', id: 'construction' },
                        { title: 'Engineering', url: '/engineering', id: 'engineering' },
                        { title: 'Procurement', url: '/procurement', id: 'procurement' },
                        { title: 'Document Control', url: '/document-control', id: 'document-control' }
                    ]
                },
                {
                    id: 'epcm-design',
                    title: 'Design & Engineering',
                    visible: true,
                    links: [
                        { title: 'Architectural', url: '/architectural', id: 'architectural' },
                        { title: 'Chemical Engineering', url: '/chemical-engineering', id: 'chemical-engineering' },
                        { title: 'Civil Engineering', url: '/civil-engineering', id: 'civil-engineering' },
                        { title: 'Electrical Engineering', url: '/electrical-engineering', id: 'electrical-engineering' },
                        { title: 'Mechanical Engineering', url: '/mechanical-engineering', id: 'mechanical-engineering' }
                    ]
                },
                {
                    id: 'epcm-management',
                    title: 'Management & Directors',
                    visible: true,
                    links: [
                        { title: 'Board of Directors', url: '/board-of-directors', id: 'board-of-directors' },
                        { title: 'Director: Construction', url: '/director-construction', id: 'director-construction' },
                        { title: 'Director: Engineering', url: '/director-engineering', id: 'director-engineering' },
                        { title: 'Director: Finance', url: '/director-finance', id: 'director-finance' },
                        { title: 'Director: HSE', url: '/director-hse', id: 'director-hse' }
                    ]
                }
            ];

            console.log('[UIDisplaySettingsManager] Returning default EPCM sections:', defaultSections.length);
            return defaultSections;
        } catch (error) {
            console.error('Error getting accordion sections:', error);
            // Return minimal fallback
            return [
                {
                    id: 'fallback',
                    title: 'Navigation',
                    visible: true,
                    links: [
                        { title: 'Home', url: '/home', id: 'home' },
                        { title: 'Administration', url: '/administration', id: 'administration' }
                    ]
                }
            ];
        }
    }

    /**
     * Fetch pages from database (placeholder method for compatibility)
     * @returns {Promise<void>}
     */
    async fetchPagesFromDatabase() {
        try {
            console.log('[UIDisplaySettingsManager] fetchPagesFromDatabase called - using fallback data');
            // This method is called by the accordion component but we'll use fallback data
            // In a full implementation, this would fetch from the API
            return Promise.resolve();
        } catch (error) {
            console.error('Error fetching pages from database:', error);
            return Promise.resolve();
        }
    }
}

// Create and export singleton instance
const settingsManager = new UIDisplaySettingsManager();

// Export both the class and the instance for flexibility
export { UIDisplaySettingsManager };
export default settingsManager;
// File verified as regular file for deployment - Wed Aug  6 15:42:15 SAST 2025
// File verified as regular file for deployment - Wed Aug  6 15:42:40 SAST 2025
