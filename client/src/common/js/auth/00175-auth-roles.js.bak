// Use standard ES imports
import { getSupabase } from './00175-supabase-client.js';
import { environment } from '../config/00200-environment.js';
import logger from '../utils/00200-logger.js'; // Import the default logger instance

/**
 * Role and Permission Management System
 */
class RoleManager {
    constructor() {
        this.roleCache = new Map();
        this.permissionCache = new Map();
        this.cacheDuration = 5 * 60 * 1000; // 5 minutes
        this.adminEmail = 'tennantalistair@gmail.com';
    }

    /**
     * Clear role and permission caches
     */
    clearCache() {
        this.roleCache.clear();
        this.permissionCache.clear();
        logger.info('🧹 Role and permission caches cleared');
    }

    /**
     * Check if cache entry is valid
     * @param {Object} cacheEntry Cache entry to check
     * @returns {boolean} Whether cache entry is valid
     */
    isCacheValid(cacheEntry) {
        if (!cacheEntry) return false;
        return Date.now() - cacheEntry.timestamp < this.cacheDuration;
    }

    /**
     * Get user from Supabase
     * @returns {Promise<Object|null>} User object or null
     */
    async getUser() {
        try {
            const supabase = await getSupabase();
            const { data: { user } } = await supabase.auth.getUser();
            return user;
        } catch (error) {
            logger.error('❌ Error getting user:', error); // Use logger.error for errors
            return null;
        }
    }

    /**
     * Check if user is admin
     * @returns {Promise<boolean>}
     */
    async isAdmin() {
        try {
            console.log('[AUTH_DEBUG] 🔍 Starting admin check...');
            console.log('[AUTH_DEBUG] Environment config:', {
                isLocal: environment.isLocal,
                environment: environment.environment
            });

            // In development mode, allow admin access for testing
            if (environment.isLocal && environment.environment === 'development') {
                console.log('[AUTH_DEBUG] 🔧 Development mode detected: Admin access granted');
                logger.info('🔧 Development mode: Admin access granted');
                return true;
            }

            console.log('[AUTH_DEBUG] 👤 Getting user...');
            const user = await this.getUser();
            console.log('[AUTH_DEBUG] User result:', {
                hasUser: !!user,
                userId: user?.id,
                userEmail: user?.email
            });
            
            if (!user) {
                console.log('[AUTH_DEBUG] ❌ No user found, returning false');
                return false;
            }

            // Direct admin check
            console.log('[AUTH_DEBUG] 📧 Checking admin email...');
            console.log('[AUTH_DEBUG] Admin email:', this.adminEmail);
            console.log('[AUTH_DEBUG] User email:', user.email);
            
            if (user.email === this.adminEmail) {
                console.log('[AUTH_DEBUG] ✅ Admin user detected by email');
                logger.info('✅ Admin user detected');
                return true;
            }

            // Check cached admin status
            console.log('[AUTH_DEBUG] 🗄️ Checking cache...');
            const cacheEntry = this.roleCache.get(user.id);
            console.log('[AUTH_DEBUG] Cache entry:', cacheEntry);
            
            if (this.isCacheValid(cacheEntry)) {
                console.log('[AUTH_DEBUG] ✅ Valid cache found, checking roles...');
                const isAdminFromCache = cacheEntry.roles.includes('admin');
                console.log('[AUTH_DEBUG] Admin from cache:', isAdminFromCache);
                return isAdminFromCache;
            }

            // Check database roles
            console.log('[AUTH_DEBUG] 🗃️ Checking database roles...');
            const supabase = await getSupabase();
            const { data: roles, error } = await supabase
                .from('user_roles')
                .select('role_name')
                .eq('user_id', user.id);

            console.log('[AUTH_DEBUG] Database query result:', { roles, error });

            if (error) {
                console.log('[AUTH_DEBUG] ❌ Database error:', error);
                throw error;
            }

            // Cache roles with timestamp
            const roleNames = roles.map(r => r.role_name);
            console.log('[AUTH_DEBUG] Role names:', roleNames);
            
            this.roleCache.set(user.id, {
                roles: roleNames,
                timestamp: Date.now()
            });

            const isAdminFromDB = roleNames.includes('admin');
            console.log('[AUTH_DEBUG] Admin from database:', isAdminFromDB);
            return isAdminFromDB;
        } catch (error) {
            console.log('[AUTH_DEBUG] ❌ Admin check error:', error);
            logger.error('❌ Admin check error:', error); // Use logger.error
            return false;
        }
    }

    /**
     * Check if user has specific permission
     * @param {string} permission Permission to check
     * @returns {Promise<boolean>}
     */
    async hasPermission(permission) {
        try {
            if (!permission || typeof permission !== 'string') {
                throw new Error('Invalid permission parameter');
            }

            // In development mode, allow all permissions for testing
            if (environment.isLocal && environment.environment === 'development') {
                return true;
            }
            if (await this.isAdmin()) return true;

            const user = await this.getUser();
            if (!user) return false;

            // Check cached permission
            const cacheKey = `${user.id}:${permission}`;
            const cacheEntry = this.permissionCache.get(cacheKey);
            if (this.isCacheValid(cacheEntry)) {
                return cacheEntry.hasPermission;
            }

            // Check database permissions
            const supabase = await getSupabase();
            const { data: roles, error } = await supabase
                .from('user_roles')
                .select(`
                    role_name,
                    role_permissions (
                        permission_name
                    )
                `)
                .eq('user_id', user.id);

            if (error) throw error;

            const hasPermission = roles.some(role => 
                role.role_permissions.some(p => p.permission_name === permission)
            );

            // Cache result with timestamp
            this.permissionCache.set(cacheKey, {
                hasPermission,
                timestamp: Date.now()
            });

            return hasPermission;
        } catch (error) {
            logger.error('❌ Permission check error:', error); // Use logger.error
            return false;
        }
    }

    /**
     * Get all permissions for current user
     * @returns {Promise<string[]>}
     */
    async getUserPermissions() {
        try {
            // In development mode, return all permissions for testing
            if (environment.isLocal && environment.environment === 'development') {
                return ['*'];
            }
            if (await this.isAdmin()) return ['*'];

            const user = await this.getUser();
            if (!user) return [];

            // Check cached permissions
            const cacheEntry = this.permissionCache.get(user.id);
            if (this.isCacheValid(cacheEntry)) {
                return cacheEntry.permissions;
            }

            // Get permissions from database
            const supabase = await getSupabase();
            const { data: roles, error } = await supabase
                .from('user_roles')
                .select(`
                    role_name,
                    role_permissions (
                        permission_name
                    )
                `)
                .eq('user_id', user.id);

            if (error) throw error;

            // Flatten and deduplicate permissions
            const permissions = [...new Set(
                roles.flatMap(role => 
                    role.role_permissions.map(p => p.permission_name)
                )
            )];

            // Cache permissions with timestamp
            this.permissionCache.set(user.id, {
                permissions,
                timestamp: Date.now()
            });

            return permissions;
        } catch (error) {
            logger.error('❌ Error getting permissions:', error); // Use logger.error
            return [];
        }
    }

    /**
     * Initialize RBAC for a user
     * @param {string} userId User ID to initialize RBAC for
     * @returns {Promise<boolean>} Success status
     */
    async initializeRBAC(userId) {
        try {
            if (!userId || typeof userId !== 'string') {
                throw new Error('Invalid user ID');
            }

            // In development mode, always return true for testing
            if (environment.isLocal && environment.environment === 'development') {
                return true;
            }

            logger.info('🔄 Initializing RBAC for user:', userId);
            
            // Clear existing caches
            this.clearCache();

            const supabase = await getSupabase();
            const { data: roles, error } = await supabase
                .from('user_roles')
                .select(`
                    role_name,
                    role_permissions (
                        permission_name
                    )
                `)
                .eq('user_id', userId);

            if (error) throw error;

            // Cache roles
            this.roleCache.set(userId, {
                roles: roles.map(r => r.role_name),
                timestamp: Date.now()
            });

            // Cache permissions
            const permissions = roles.flatMap(role => 
                role.role_permissions.map(p => p.permission_name)
            );
            this.permissionCache.set(userId, {
                permissions: [...new Set(permissions)],
                timestamp: Date.now()
            });

            logger.info('✅ RBAC initialized successfully');
            return true;
        } catch (error) {
            logger.error('❌ RBAC initialization error:', error); // Use logger.error
            return false;
        }
    }

    /**
     * Log audit event
     * @param {string} action Action performed
     * @param {string} userId User ID (optional)
     * @param {Object} details Additional details
     */
    async logAuditEvent(action, userId = null, details = {}) {
        try {
            if (!action || typeof action !== 'string') {
                throw new Error('Invalid action parameter');
            }

            // In development mode, skip audit logging
            if (environment.isLocal && environment.environment === 'development') {
                logger.info('🔧 Development mode: Skipping audit log for:', action);
                return;
            }

            const supabase = await getSupabase();
            
            const auditLog = {
                action,
                user_id: userId,
                details: {
                    ...details,
                    ip_address: window.clientIP || 'unknown',
                    user_agent: navigator.userAgent,
                    timestamp: new Date().toISOString()
                }
            };

            await supabase
                .from('audit_logs')
                .insert([auditLog])
                .throwOnError();

            logger.info('📝 Audit event logged:', action);
        } catch (error) {
            logger.error('❌ Audit logging error:', error); // Use logger.error
        }
    }
}

// Create singleton instance
const roleManager = new RoleManager();

// Log when module is loaded
logger.info('📦 Auth roles module loaded');

// Export the methods
export const clearRoleCache = () => roleManager.clearCache();
export const isAdmin = () => roleManager.isAdmin();
export const hasPermission = (permission) => roleManager.hasPermission(permission);
export const getUserPermissions = () => roleManager.getUserPermissions();
export const initializeRBAC = (userId) => roleManager.initializeRBAC(userId);
export const logAuditEvent = (action, userId, details) => roleManager.logAuditEvent(action, userId, details);
