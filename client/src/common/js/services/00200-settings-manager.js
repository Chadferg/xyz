import { VectorStoreAdapter } from './00200-vector-store-adapter.js';

export class SettingsManager {
    static SETTINGS_KEY = "simandouAISettings";

    static getSettings() {
        const settings = localStorage.getItem(this.SETTINGS_KEY);
        return settings ? JSON.parse(settings) : {};
    }

    static saveSettings(settings) {
        localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
    }

    static updateSettings(updates) {
        const currentSettings = this.getSettings();
        const newSettings = { ...currentSettings, ...updates };
        this.saveSettings(newSettings);
        return newSettings;
    }

    static configureVectorStore(type = VectorStoreAdapter.STORES.SUPABASE, config = {}) {
        const updates = {
            vectorStoreType: type,
            ...config
        };

        if (type === VectorStoreAdapter.STORES.SUPABASE) {
            // Set default Supabase configuration if not provided
            if (!config.supabaseUrl) {
                // Use environment-aware URL or localhost for development
                updates.supabaseUrl = typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
                    ? window.location.origin 
                    : 'http://localhost:3060';
            }
            if (!config.vectorStoreEndpoint) {
                // Use environment-aware endpoint
                updates.vectorStoreEndpoint = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
                    ? `${window.location.origin}/api/vector/upsert`
                    : 'http://localhost:3060/api/vector/upsert';
            }
        }

        return this.updateSettings(updates);
    }

    static setSupabaseConfig(url, key) {
        return this.configureVectorStore(VectorStoreAdapter.STORES.SUPABASE, {
            supabaseUrl: url,
            supabaseKey: key
        });
    }

    static setPineconeConfig(apiKey, index) {
        return this.configureVectorStore(VectorStoreAdapter.STORES.PINECONE, {
            pineconeApiKey: apiKey,
            pineconeIndex: index
        });
    }
}
