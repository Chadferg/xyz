/**
 * @fileoverview Common Utilities Global Module
 * Provides shared utility functions through window object and ES modules
 */

import { environment } from '../config/00200-environment.js';
import logger from "@common/js/utils/00200-logger.js";

// Log initialization
logger('📦 Loading common utilities (global)...');

// Create utilities object
const utils = {
    /**
     * Log a message with optional data
     * @param {string} message - The message to log
     * @param {*} [data] - Optional data to log
     */
    log(message, data) {
        if (data) {
            logger(message, data);
        } else {
            logger(message);
        }
    },

    /**
     * Get an element by ID with error handling
     * @param {string} id - The element ID
     * @returns {HTMLElement} The found element
     * @throws {Error} If element not found
     */
    getElement(id) {
        const element = document.getElementById(id);
        if (!element) {
            throw new Error(`Element not found: ${id}`);
        }
        return element;
    },

    /**
     * Check if running in local environment
     * @returns {boolean} True if local environment
     */
    isLocalEnvironment() {
        return environment.isLocal;
    },

    /**
     * Show loading indicator
     * @param {string} message - Optional loading message
     */
    showLoading(message = 'Loading...') {
        const loadingIndicator = this.getElement('loading-indicator');
        loadingIndicator.style.display = 'block';
        loadingIndicator.setAttribute('aria-label', message);
    },

    /**
     * Hide loading indicator
     */
    hideLoading() {
        const loadingIndicator = this.getElement('loading-indicator');
        loadingIndicator.style.display = 'none';
    },

    /**
     * Format a date string
     * @param {string|Date} date - The date to format
     * @returns {string} Formatted date string
     */
    formatDate(date) {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    /**
     * Validate an email address
     * @param {string} email - The email to validate
     * @returns {boolean} True if valid
     */
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    /**
     * Create a debounced function
     * @param {Function} func - The function to debounce
     * @param {number} wait - The debounce delay in milliseconds
     * @returns {Function} Debounced function
     */
    debounce(func, wait) {
        let timeout;
        return (...args) => {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Create a throttled function
     * @param {Function} func - The function to throttle
     * @param {number} limit - The throttle limit in milliseconds
     * @returns {Function} Throttled function
     */
    throttle(func, limit) {
        let inThrottle = false;
        return (...args) => {
            if (!inThrottle) {
                func(...args);
                inThrottle = true;
                setTimeout(() => {
                    inThrottle = false;
                }, limit);
            }
        };
    },

    /**
     * Generate a UUID
     * @returns {string} A UUID string
     */
    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    },

    /**
     * Deep clone an object
     * @param {*} obj - The object to clone
     * @returns {*} Cloned object
     */
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    /**
     * Safely parse JSON
     * @param {string} str - The string to parse
     * @param {*} fallback - Fallback value if parsing fails
     * @returns {*} Parsed object or fallback
     */
    safeJSONParse(str, fallback = null) {
        try {
            return JSON.parse(str);
        } catch (e) {
            return fallback;
        }
    },

    /**
     * Get a cookie value by name
     * @param {string} name - Cookie name
     * @returns {string|null} Cookie value or null
     */
    getCookie(name) {
        const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
        return match ? decodeURIComponent(match[2]) : null;
    },

    /**
     * Set a cookie
     * @param {string} name - Cookie name
     * @param {string} value - Cookie value
     * @param {number} days - Days until expiration
     */
    setCookie(name, value, days = 7) {
        const d = new Date();
        d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = `${name}=${encodeURIComponent(value)};expires=${d.toUTCString()};path=/`;
    },

    /**
     * Delete a cookie
     * @param {string} name - Cookie name
     */
    deleteCookie(name) {
        this.setCookie(name, '', -1);
    },

    /**
     * Format file size
     * @param {number} bytes - Size in bytes
     * @returns {string} Formatted size string
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${Number.parseFloat((bytes / (k ** i)).toFixed(2))} ${sizes[i]}`;
    },

    /**
     * Check if a value is empty
     * @param {*} value - Value to check
     * @returns {boolean} True if empty
     */
    isEmpty(value) {
        if (value === null || value === undefined) return true;
        if (typeof value === 'string') return value.trim() === '';
        if (Array.isArray(value)) return value.length === 0;
        if (typeof value === 'object') return Object.keys(value).length === 0;
        return false;
    },

    /**
     * Capitalize first letter of a string
     * @param {string} str - String to capitalize
     * @returns {string} Capitalized string
     */
    capitalizeFirst(str) {
        if (typeof str !== 'string' || !str) return str;
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    /**
     * Convert string to camelCase
     * @param {string} str - String to convert
     * @returns {string} camelCase string
     */
    toCamelCase(str) {
        return str
            .replace(/(?:^\w|[A-Z]|\b\w)/g, (letter, index) => 
                index === 0 ? letter.toLowerCase() : letter.toUpperCase())
            .replace(/\s+/g, '');
    },

    /**
     * Convert string to kebab-case
     * @param {string} str - String to convert
     * @returns {string} kebab-case string
     */
    toKebabCase(str) {
        return str
            .replace(/([a-z])([A-Z])/g, '$1-$2')
            .replace(/\s+/g, '-')
            .toLowerCase();
    },

    /**
     * Truncate a string
     * @param {string} str - String to truncate
     * @param {number} length - Max length
     * @param {string} ending - Ending string
     * @returns {string} Truncated string
     */
    truncate(str, length = 50, ending = '...') {
        if (str.length > length) {
            return str.substring(0, length - ending.length) + ending;
        }
        return str;
    }
};

// Attach individual functions to window for global access
for (const key of Object.keys(utils)) {
    window[key] = utils[key].bind(utils);
}

// Attach utils object to window
window.utils = utils;

logger('✅ Common utilities (global) loaded');

// Export individual functions and utils object for ES modules
// Export individual functions and utils object for ES modules
const {
    log: utilLog,  // Rename to avoid conflict with imported logger
    getElement,
    isLocalEnvironment,
    showLoading,
    hideLoading,
    formatDate,
    validateEmail,
    debounce,
    throttle,
    generateUUID,
    deepClone,
    safeJSONParse,
    getCookie,
    setCookie,
    deleteCookie,
    formatFileSize,
    isEmpty,
    capitalizeFirst,
    toCamelCase,
    toKebabCase,
    truncate
} = utils;

export {
    utilLog as log,  // Export with original name
    getElement,
    isLocalEnvironment,
    showLoading,
    hideLoading,
    formatDate,
    validateEmail,
    debounce,
    throttle,
    generateUUID,
    deepClone,
    safeJSONParse,
    getCookie,
    setCookie,
    deleteCookie,
    formatFileSize,
    isEmpty,
    capitalizeFirst,
    toCamelCase,
    toKebabCase,
    truncate
};

export default utils;
