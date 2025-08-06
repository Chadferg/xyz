import { buttonManager } from './00200-ui-buttons.js';
import { createSettingsUI } from './00200-ui-builder.js';
import { showToast } from './00200-ui-toast.js';
import UIDisplaySettingsManager from './00200-ui-display-settings.js';
// import { initializeAccordion } from '../../components/accordion/js/00200-all-accordion.js'; // Removed import for legacy accordion
import { getSupabase } from '../auth/00175-supabase-client.js';

class UISettings {
    constructor() {
        this.initialized = false;
        this.settings = new Map();
        this.displayManager = UIDisplaySettingsManager;
    }

    async initialize() {
        if (this.initialized) {
            console.warn('UI Settings already initialized');
            return;
        }

        try {
            // Initialize button manager
            await buttonManager.initialize();

            // Initialize display manager
            await this.displayManager.initialize();

            // Initialize accordion - No longer needed here, handled by React component
            // await initializeAccordion(); 

            // Load settings from database
            await this.loadSettings();

            // Create settings UI
            await createSettingsUI(this.settings);

            this.initialized = true;
            console.log('UI Settings initialized');

            showToast('Settings loaded successfully', 'success');

        } catch (error) {
            console.error('Error initializing UI Settings:', error);
            showToast('Error loading settings', 'error');
            throw error;
        }
    }

    async loadSettings() {
        try {
            const supabase = await getSupabase();
            const { data, error } = await supabase
                .from('ui_settings')
                .select('*');

            if (error) throw error;

            this.settings.clear();
            if (data) {
                for (const setting of data) {
                    this.settings.set(setting.setting_id, {
                        value: setting.value,
                        type: setting.type,
                        scope: setting.scope,
                        metadata: setting.metadata
                    });
                }
            }

            console.log('Settings loaded successfully');

        } catch (error) {
            console.error('Error loading settings:', error);
            throw error;
        }
    }

    async updateSetting(settingId, value) {
        try {
            const supabase = await getSupabase();
            const { error } = await supabase
                .from('ui_settings')
                .upsert([{
                    setting_id: settingId,
                    value,
                    updated_at: new Date().toISOString()
                }]);

            if (error) throw error;

            const setting = this.settings.get(settingId) || {};
            this.settings.set(settingId, {
                ...setting,
                value
            });

            console.log(`Setting updated: ${settingId}`, value);
            showToast('Setting updated successfully', 'success');

            // Update UI components
            await this.refreshUI();

        } catch (error) {
            console.error('Error updating setting:', error);
            showToast('Error updating setting', 'error');
            throw error;
        }
    }

    async refreshUI() {
        try {
            // Refresh button states
            await buttonManager.refreshButtonStates();

            // Refresh display settings
            await this.displayManager.refresh();

            // Refresh accordion - No longer needed here, handled by React component
            // await initializeAccordion(); 

            // Refresh settings UI
            await createSettingsUI(this.settings);

            console.log('UI refreshed successfully');
            showToast('UI refreshed successfully', 'success');

        } catch (error) {
            console.error('Error refreshing UI:', error);
            showToast('Error refreshing UI', 'error');
            throw error;
        }
    }

    getSetting(settingId) {
        return this.settings.get(settingId);
    }

    getAllSettings() {
        return Array.from(this.settings.entries()).map(([id, setting]) => ({
            id,
            ...setting
        }));
    }

    getSettingsByScope(scope) {
        return Array.from(this.settings.entries())
            .filter(([_, setting]) => setting.scope === scope)
            .map(([id, setting]) => ({
                id,
                ...setting
            }));
    }
}

// Create and export singleton instance
export const uiSettings = new UISettings();
