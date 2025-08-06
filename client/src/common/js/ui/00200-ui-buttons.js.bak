
import { getSupabase } from '../auth/00175-supabase-client.js';

// Button manager singleton
class ButtonManager {
    constructor() {
        this.initialized = false;
        this.buttonStates = new Map();
    }

    async initialize() {
        if (this.initialized) {
            console.warn('Button manager already initialized');
            return;
        }

        try {
            const supabase = await getSupabase();
            const { data, error } = await supabase
                .from('ui_button_settings')
                .select('*');

            if (error) throw error;

            if (data) {
                for (const setting of data) {
                    this.buttonStates.set(setting.button_id, {
                        visible: setting.visible,
                        enabled: setting.enabled,
                        label: setting.label
                    });
                }
            }

            this.initialized = true;
            console.log('Button manager initialized');

        } catch (error) {
            console.error('Error initializing button manager:', error);
            throw error;
        }
    }

    getButtonState(buttonId) {
        return this.buttonStates.get(buttonId) || {
            visible: true,
            enabled: true,
            label: null
        };
    }

    getButtonSettings() {
        // Convert buttonStates to the format expected by the UI builder
        const settings = new Map();
        for (const [buttonId, state] of this.buttonStates) {
            settings.set(buttonId, {
                button_id: buttonId,
                button_name: state.label || `Button ${buttonId}`,
                is_visible: state.visible
            });
        }
        return settings;
    }

    async updateButtonState(buttonId, state) {
        try {
            const supabase = await getSupabase();
            const { error } = await supabase
                .from('ui_button_settings')
                .upsert([{
                    button_id: buttonId,
                    ...state,
                    updated_at: new Date().toISOString()
                }]);

            if (error) throw error;

            this.buttonStates.set(buttonId, state);
            console.log(`Button state updated: ${buttonId}`, state);

        } catch (error) {
            console.error('Error updating button state:', error);
            throw error;
        }
    }

    async refreshButtonStates() {
        try {
            const supabase = await getSupabase();
            const { data, error } = await supabase
                .from('ui_button_settings')
                .select('*');

            if (error) throw error;

            this.buttonStates.clear();
            if (data) {
                for (const setting of data) {
                    this.buttonStates.set(setting.button_id, {
                        visible: setting.visible,
                        enabled: setting.enabled,
                        label: setting.label
                    });
                }
            }

            console.log('Button states refreshed');

        } catch (error) {
            console.error('Error refreshing button states:', error);
            throw error;
        }
    }
}

// Create and export singleton instance
export const buttonManager = new ButtonManager();
