import { getSupabase } from './00175-supabase-client.js';
import { logAuditEvent } from './00175-auth-roles.js';

/**
 * Handle password reset request
 * @param {string} email User's email address
 * @returns {Promise<Object>} Result object
 */
export async function handlePasswordReset(email) {
    try {
        const supabase = await getSupabase();
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/00175-password-reset.html`
        });

        if (error) {
            throw error;
        }

        await logAuditEvent('password_reset_requested', { email });
        return { success: true };
    } catch (error) {
        console.error('Password reset error:', error);
        return { success: false, error };
    }
}

/**
 * Update user's password
 * @param {string} newPassword New password
 * @returns {Promise<Object>} Result object
 */
export async function updatePassword(newPassword) {
    try {
        const supabase = await getSupabase();
        const { error } = await supabase.auth.updateUser({
            password: newPassword
        });

        if (error) {
            throw error;
        }

        await logAuditEvent('password_updated');
        return { success: true };
    } catch (error) {
        console.error('Password update error:', error);
        return { success: false, error };
    }
}

/**
 * Validate password strength
 * @param {string} password Password to validate
 * @returns {Object} Validation result with isValid and message
 */
export function validatePassword(password) {
    if (!password) {
        return {
            isValid: false,
            message: 'Password is required'
        };
    }

    if (password.length < 8) {
        return {
            isValid: false,
            message: 'Password must be at least 8 characters long'
        };
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasUpperCase || !hasLowerCase || !hasNumbers || !hasSpecialChar) {
        return {
            isValid: false,
            message: 'Password must contain uppercase, lowercase, numbers, and special characters'
        };
    }

    return {
        isValid: true,
        message: 'Password meets requirements'
    };
}
