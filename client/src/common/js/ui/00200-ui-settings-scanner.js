import { getSupabase } from '../auth/00175-supabase-client.js';
// import { initializeAccordion } from '../../components/accordion/js/00200-all-accordion.js'; // Removed import for legacy accordion

class UISettingsScanner {
    constructor() {
        this.initialized = false;
        this.settings = new Map();
        this.lastScanTime = null;
    }

    async initialize() {
        if (this.initialized) {
            console.warn('UI Settings Scanner already initialized');
            return;
        }

        try {
            await this.scanSettings();
            this.initialized = true;
            console.log('UI Settings Scanner initialized');

        } catch (error) {
            console.error('Error initializing UI Settings Scanner:', error);
            throw error;
        }
    }

    async scanSettings() {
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
                        scope: setting.scope
                    });
                }
            }

            this.lastScanTime = new Date();
            console.log('Settings scanned successfully');

        } catch (error) {
            console.error('Error scanning settings:', error);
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

        } catch (error) {
            console.error('Error updating setting:', error);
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

    async refreshSettings() {
        await this.scanSettings();
        console.log('Settings refreshed');
    }
}

// Create and export singleton instance
export const uiSettingsScanner = new UISettingsScanner();
