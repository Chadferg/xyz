// User Settings Page JavaScript

class UserSettingsManager {
    constructor() {
        this.settings = {};
        this.init();
    }

    init() {
        this.loadSettings();
        this.bindEvents();
        this.populateForm();
    }

    bindEvents() {
        // Save buttons
        document.getElementById('saveSettings')?.addEventListener('click', () => this.saveSettings());
        document.getElementById('saveAllSettings')?.addEventListener('click', () => this.saveSettings());
        
        // Reset button
        document.getElementById('resetToDefaults')?.addEventListener('click', () => this.resetToDefaults());
        
        // Special action buttons
        document.getElementById('changePassword')?.addEventListener('click', () => this.changePassword());
        document.getElementById('exportData')?.addEventListener('click', () => this.exportData());
        
        // Auto-save on change
        this.bindAutoSave();
    }

    bindAutoSave() {
        const inputs = document.querySelectorAll('select, input[type="checkbox"], input[type="text"], input[type="email"], input[type="number"]');
        inputs.forEach(input => {
            input.addEventListener('change', () => {
                this.updateSetting(input.name, this.getInputValue(input));
            });
        });
    }

    getInputValue(input) {
        if (input.type === 'checkbox') {
            return input.checked;
        }
        return input.value;
    }

    updateSetting(key, value) {
        this.settings[key] = value;
        // Auto-save to localStorage
        localStorage.setItem('userSettings', JSON.stringify(this.settings));
    }

    loadSettings() {
        try {
            const saved = localStorage.getItem('userSettings');
            this.settings = saved ? JSON.parse(saved) : this.getDefaultSettings();
        } catch (error) {
            console.error('Error loading settings:', error);
            this.settings = this.getDefaultSettings();
        }
    }

    getDefaultSettings() {
        return {
            language: 'en',
            timezone: 'UTC',
            dateFormat: 'DD/MM/YYYY',
            theme: 'light',
            fontSize: 'medium',
            density: 'comfortable',
            animations: true,
            emailNotifications: true,
            browserNotifications: true,
            documentUpdates: true,
            systemAlerts: true,
            notificationFrequency: 'immediate',
            analytics: true,
            activityTracking: true,
            shareUsageData: false,
            sessionTimeout: '60',
            twoFactorAuth: false
        };
    }

    populateForm() {
        Object.keys(this.settings).forEach(key => {
            const element = document.querySelector(`[name="${key}"]`);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = this.settings[key];
                } else {
                    element.value = this.settings[key];
                }
            }
        });
    }

    saveSettings() {
        try {
            // Collect all form data
            const formData = new FormData();
            const inputs = document.querySelectorAll('select, input[type="checkbox"], input[type="text"], input[type="email"], input[type="number"]');
            
            inputs.forEach(input => {
                if (input.name) {
                    formData.append(input.name, this.getInputValue(input));
                    this.settings[input.name] = this.getInputValue(input);
                }
            });

            // Save to localStorage
            localStorage.setItem('userSettings', JSON.stringify(this.settings));

            // Here you would typically send to server
            // await this.sendToServer(this.settings);

            this.showMessage('Settings saved successfully!', 'success');
            this.applySettings();
        } catch (error) {
            console.error('Error saving settings:', error);
            this.showMessage('Error saving settings. Please try again.', 'error');
        }
    }

    async sendToServer(settings) {
        // Placeholder for server communication
        const response = await fetch('/api/user/settings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(settings)
        });

        if (!response.ok) {
            throw new Error('Failed to save settings to server');
        }

        return response.json();
    }

    resetToDefaults() {
        if (confirm('Are you sure you want to reset all settings to defaults? This action cannot be undone.')) {
            this.settings = this.getDefaultSettings();
            this.populateForm();
            this.saveSettings();
            this.showMessage('Settings reset to defaults', 'info');
        }
    }

    applySettings() {
        // Apply theme
        if (this.settings.theme) {
            document.body.setAttribute('data-theme', this.settings.theme);
        }

        // Apply font size
        if (this.settings.fontSize) {
            document.body.setAttribute('data-font-size', this.settings.fontSize);
        }

        // Apply density
        if (this.settings.density) {
            document.body.setAttribute('data-density', this.settings.density);
        }

        // Apply animations
        if (!this.settings.animations) {
            document.body.classList.add('no-animations');
        } else {
            document.body.classList.remove('no-animations');
        }
    }

    changePassword() {
        // Placeholder for password change functionality
        this.showMessage('Password change functionality would be implemented here', 'info');
    }

    exportData() {
        try {
            const dataToExport = {
                settings: this.settings,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };

            const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
                type: 'application/json'
            });

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `user-settings-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            this.showMessage('Settings exported successfully!', 'success');
        } catch (error) {
            console.error('Error exporting data:', error);
            this.showMessage('Error exporting data. Please try again.', 'error');
        }
    }

    showMessage(message, type = 'info') {
        const container = document.getElementById('messageContainer');
        const content = document.getElementById('messageContent');
        
        if (container && content) {
            content.textContent = message;
            content.className = `message-content ${type}`;
            container.classList.remove('hidden');

            // Auto-hide after 5 seconds
            setTimeout(() => {
                container.classList.add('hidden');
            }, 5000);
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.userSettingsManager = new UserSettingsManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UserSettingsManager;
}
