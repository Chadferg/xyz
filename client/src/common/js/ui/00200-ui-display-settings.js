/**
 * @fileoverview UI Display Settings Manager
 * Manages UI display settings, themes, and visual configurations
 */

import { defaultMockSettings } from './00200-ui-display-defaults.js';
import { sectionMappings } from '../config/00200-ui-display-mappings.js';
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
     * Uses the actual sectionMappings structure from 00200-ui-display-mappings.js
     * @returns {Array} Array of accordion sections
     */
    getAccordionSections() {
        console.log('[UIDisplaySettingsManager] getAccordionSections called - START');
        
        try {
            // Check if sectionMappings is available
            if (typeof sectionMappings === 'undefined') {
                console.error('[UIDisplaySettingsManager] sectionMappings is undefined - import failed');
                throw new Error('sectionMappings import failed');
            }
            
            console.log('[UIDisplaySettingsManager] sectionMappings available, keys:', Object.keys(sectionMappings));
            
            // Convert sectionMappings to accordion format
            const sections = [];
            
            // Check if sectionMappings is properly loaded
            if (!sectionMappings || typeof sectionMappings !== 'object') {
                console.error('[UIDisplaySettingsManager] sectionMappings is not available or not an object');
                throw new Error('UI display mappings not loaded properly');
            }

            console.log('[UIDisplaySettingsManager] Processing sectionMappings keys:', Object.keys(sectionMappings));

            // Process each section mapping
            Object.entries(sectionMappings).forEach(([sectionKey, sectionData]) => {
                try {
                    // Skip the sectors definition and LLM configurations
                    if (sectionKey === 'sectors' || !sectionData || !sectionData.title) {
                        console.log('[UIDisplaySettingsManager] Skipping section:', sectionKey);
                        return;
                    }
                    
                    console.log('[UIDisplaySettingsManager] Processing section:', sectionKey, sectionData.title);
                    
                    // Create section object
                    const section = {
                        id: sectionKey,
                        title: sectionData.title || 'Untitled',
                        visible: true,
                        optionId: sectionData.optionId || 999,
                        sector: sectionData.sector || 'global',
                        allowedOrganizations: sectionData.allowedOrganizations || [],
                        links: [],
                        subsections: {}
                    };
                    
                    // Add main section links
                    if (sectionData.links && Array.isArray(sectionData.links) && sectionData.links.length > 0) {
                        section.links = sectionData.links.map((link, index) => ({
                            title: sectionData.title,
                            url: `/${link}`,
                            id: `${sectionKey}-link-${index}`,
                            optionId: sectionData.optionId || 999
                        }));
                    }
                    
                    // Process subsections - accordion expects an OBJECT, not an array
                    if (sectionData.subsections && typeof sectionData.subsections === 'object' && Object.keys(sectionData.subsections).length > 0) {
                        Object.entries(sectionData.subsections).forEach(([subKey, subData]) => {
                            try {
                                const subsection = {
                                    id: subKey,
                                    title: subData.title || 'Untitled Subsection',
                                    visible: true,
                                    optionId: subData.optionId || 999,
                                    sector: subData.sector || 'global',
                                    allowedOrganizations: subData.allowedOrganizations || [],
                                    links: []
                                };
                                
                                // Add subsection links
                                if (subData.links && Array.isArray(subData.links) && subData.links.length > 0) {
                                    subsection.links = subData.links.map((link, index) => ({
                                        title: subData.title,
                                        url: `/${link}`,
                                        id: `${subKey}-link-${index}`,
                                        optionId: subData.optionId || 999
                                    }));
                                }
                                
                                // Store subsection as object property, not array element
                                section.subsections[subKey] = subsection;
                            } catch (subError) {
                                console.error('[UIDisplaySettingsManager] Error processing subsection:', subKey, subError);
                            }
                        });
                    }
                    
                    sections.push(section);
                } catch (sectionError) {
                    console.error('[UIDisplaySettingsManager] Error processing section:', sectionKey, sectionError);
                }
            });
            
            // Sort sections by optionId for consistent ordering
            sections.sort((a, b) => (a.optionId || 0) - (b.optionId || 0));
            
            const totalLinks = sections.reduce((total, section) => {
                try {
                    const sectionLinks = section.links ? section.links.length : 0;
                    const subsectionLinks = section.subsections ? Object.values(section.subsections).reduce((subTotal, sub) => 
                        subTotal + (sub.links ? sub.links.length : 0), 0) : 0;
                    return total + sectionLinks + subsectionLinks;
                } catch (calcError) {
                    console.error('[UIDisplaySettingsManager] Error calculating links for section:', section.id, calcError);
                    return total;
                }
            }, 0);
                    
            console.log('[UIDisplaySettingsManager] SUCCESS: Returning real sectionMappings with', sections.length, 'sections and', totalLinks, 'total links');
            
            if (sections.length === 0) {
                console.warn('[UIDisplaySettingsManager] No sections generated, using fallback');
                throw new Error('No sections generated from mappings');
            }
            
            return sections;
        } catch (error) {
            console.error('[UIDisplaySettingsManager] ERROR in getAccordionSections:', error);
            console.log('[UIDisplaySettingsManager] Falling back to minimal accordion');
            
            // Return robust minimal fallback
            const fallbackSections = [
                {
                    id: 'accordion-button-00100',
                    title: 'Home',
                    visible: true,
                    optionId: 1,
                    display_order: 100,
                    links: [
                        { title: 'Home', url: '/home', id: 'home-link' }
                    ],
                    subsections: {}
                },
                {
                    id: 'accordion-button-00102',
                    title: 'Administration',
                    visible: true,
                    optionId: 2,
                    display_order: 200,
                    links: [
                        { title: 'Administration', url: '/administration', id: 'admin-link' }
                    ],
                    subsections: {}
                },
                {
                    id: 'accordion-button-00400',
                    title: 'Contracts',
                    visible: true,
                    optionId: 5,
                    display_order: 400,
                    links: [
                        { title: 'Contracts', url: '/contracts', id: 'contracts-link' }
                    ],
                    subsections: {
                        'accordion-button-00435': {
                            id: 'accordion-button-00435',
                            title: 'Post-award',
                            visible: true,
                            optionId: 502,
                            links: [
                                { title: 'Post-award', url: '/00435-contracts-post-award.html', id: 'post-award-link' }
                            ]
                        }
                    }
                }
            ];
            
            console.log('[UIDisplaySettingsManager] Returning fallback with', fallbackSections.length, 'sections');
            return fallbackSections;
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
