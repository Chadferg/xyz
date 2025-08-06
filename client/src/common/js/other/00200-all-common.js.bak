/**
 * @fileoverview Common Utilities Module
 * Provides shared utility functions and event system
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import { environment, resolvePath } from "@common/js/config/00200-environment.js"; // Updated import path
// Initialize environment configuration
const env = environment;
const envConfig = {
  isProduction: environment.isProduction,
  apiUrl: environment.apiUrl,
  debug: environment.debug
};
console.log("📦 Loading common utilities...");

/**
 * Event System for handling application-wide events
 */
class EventSystem {
  constructor() {
    this.events = new Map();
  }

  on(event, handler) {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event).add(handler);
  }

  emit(event, data) {
    const handlers = this.events.get(event);
    if (handlers) {
      for (const handler of handlers) {
        handler(data);
      }
    }
  }

  off(event, handler) {
    const handlers = this.events.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }
}

// Create global event system instance
const eventSystem = new EventSystem();

/**
 * Log a message with optional data
 * @param {string} message - The message to log
 * @param {*} [data] - Optional data to log
 */
function log(message, data) {
  if (envConfig.debug) {
    if (data) {
      console.log(message, data);
      // Emit log event for potential listeners
      eventSystem.emit("log", { message, data });
    } else {
      console.log(message);
      // Emit log event for potential listeners
      eventSystem.emit("log", { message });
    }
  }
}

/**
 * Get an element by ID with error handling
 * @param {string} id - The element ID
 * @returns {HTMLElement} The found element
 * @throws {Error} If element not found
 */
function getElement(id) {
  const element = document.getElementById(id);
  if (!element) {
    const error = new Error(`Element not found: ${id}`);
    eventSystem.emit("error", { type: "ElementNotFound", error });
    throw error;
  }
  return element;
}

/**
 * Check if running in local environment
 * @returns {boolean} True if local environment
 */
function isLocalEnvironment() {
  return (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  );
}

/**
 * Show loading indicator
 * @param {string} message - Optional loading message
 */
function showLoading(message = "Loading...") {
  try {
    const loadingIndicator = getElement("loading-indicator");
    loadingIndicator.style.display = "block";
    loadingIndicator.setAttribute("aria-label", message);
    eventSystem.emit("loading:start", { message });
  } catch (error) {
    log("❌ Error showing loading indicator:", error);
  }
}

/**
 * Hide loading indicator
 */
function hideLoading() {
  try {
    const loadingIndicator = getElement("loading-indicator");
    loadingIndicator.style.display = "none";
    eventSystem.emit("loading:end");
  } catch (error) {
    log("❌ Error hiding loading indicator:", error);
  }
}

/**
 * Format a date string
 * @param {string|Date} date - The date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Validate an email address
 * @param {string} email - The email to validate
 * @returns {boolean} True if valid
 */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Create a debounced function
 * @param {Function} func - The function to debounce
 * @param {number} wait - The debounce delay in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
  let timeout;
  return (...args) => {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Create a throttled function
 * @param {Function} func - The function to throttle
 * @param {number} limit - The throttle limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit) {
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
}

/**
 * Generate a UUID
 * @returns {string} A UUID string
 */
function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Deep clone an object
 * @param {*} obj - The object to clone
 * @returns {*} Cloned object
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Safely parse JSON
 * @param {string} str - The string to parse
 * @param {*} fallback - Fallback value if parsing fails
 * @returns {*} Parsed object or fallback
 */
function safeJSONParse(str, fallback = null) {
  try {
    return JSON.parse(str);
  } catch (e) {
    eventSystem.emit("error", { type: "JSONParseError", error: e });
    return fallback;
  }
}

/**
 * Get a cookie value by name
 * @param {string} name - Cookie name
 * @returns {string|null} Cookie value or null
 */
function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

/**
 * Set a cookie
 * @param {string} name - Cookie name
 * @param {string} value - Cookie value
 * @param {number} days - Days until expiration
 */
function setCookie(name, value, days = 7) {
  const d = new Date();
  d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${d.toUTCString()};path=/`;
}

/**
 * Delete a cookie
 * @param {string} name - Cookie name
 */
function deleteCookie(name) {
  setCookie(name, "", -1);
}

/**
 * Format file size
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size string
 */
function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
}

/**
 * Check if a value is empty
 * @param {*} value - Value to check
 * @returns {boolean} True if empty
 */
function isEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return false;
}

/**
 * Capitalize first letter of a string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
function capitalizeFirst(str) {
  if (typeof str !== "string" || !str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert string to camelCase
 * @param {string} str - String to convert
 * @returns {string} camelCase string
 */
function toCamelCase(str) {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (letter, index) =>
      index === 0 ? letter.toLowerCase() : letter.toUpperCase()
    )
    .replace(/\s+/g, "");
}

/**
 * Truncate a string
 * @param {string} str - String to truncate
 * @param {number} length - Max length
 * @param {string} ending - Ending string
 * @returns {string} Truncated string
 */
function truncate(str, length = 50, ending = "...") {
  if (str.length > length) {
    return str.substring(0, length - ending.length) + ending;
  }
  return str;
}

// Initialize event listeners for common events
eventSystem.on("error", ({ type, error }) => {
  console.error(`❌ Error [${type}]:`, error);
});

console.log("✅ Common utilities loaded");

// Export public API
export {
  log,
  isLocalEnvironment,
  eventSystem,
  getElement,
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
  truncate,
};
