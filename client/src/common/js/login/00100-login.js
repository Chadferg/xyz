/**
 * @fileoverview Login Module
 * Handles login functionality
 */

import { getImagePath } from '../utils/00200-file-paths.js';

import { getSupabase } from '../auth/00175-supabase-client.js';
import authCore from '../auth/00175-auth-core.js';
console.log('🔄 [Login] Module loading...');

// Show error message
function showError(message) {
    const errorElement = document.getElementById("error-message");
    errorElement.textContent = message;
    errorElement.style.display = "block";
    console.log('❌ [Login] Error displayed:', message);
}

// This file is likely a legacy script and its functionality should be handled by the React component LoginForm.
// All event listeners and direct DOM manipulations are being removed to prevent conflicts.

console.log('✅ [Login] Module loaded');
