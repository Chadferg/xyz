/**
 * @fileoverview Authentication Configuration Module
 */

import { environment } from '../config/00200-environment.js';

console.log('🔄 [Auth Config] Module loading...');

// Authentication configuration
const authConfig = {
    // Environment detection
    isLocal: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',
    
    // Supabase configuration
    supabase: {
        url: 'https://mseizswoiwyewsidknta.supabase.co',
        anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU',
        options: {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true,
                storage: localStorage,
                storageKey: 'supabase.auth.token'
            },
            global: {
                headers: {
                    'X-Client-Info': 'construct-ai'
                }
            }
        }
    },

    // Authentication configuration
    auth: {
        sessionCheckInterval: 5000,
        publicPaths: [
            'login',
            'signup',
            'password-reset',
            'auth/callback',
            'home',
            'index.html'
        ],
        defaultRedirect: '/home',
        loginPath: 'login',
        callbackPath: 'auth/callback',
    providers: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        redirectUri: process.env.GOOGLE_REDIRECT_URI,
        scopes: ['email', 'profile'],
        responseType: 'token',
        flowType: 'implicit'
      }
    },
    debug: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: !!process.env.GOOGLE_CLIENT_SECRET,
        redirectUri: process.env.GOOGLE_REDIRECT_URI
      }
    }
    },

    // Helper methods
    isPublic(path = window.location.pathname) {
        console.log('🔍 [AUTH CONFIG] Checking path:', {
            path,
            publicPaths: this.auth.publicPaths,
            timestamp: new Date().toISOString()
        });

        // Remove leading slash and any base path for comparison
        const cleanPath = path.replace(/^\/+/, '');
        
        console.log('🔍 [AUTH CONFIG] Clean path:', {
            original: path,
            cleaned: cleanPath,
            timestamp: new Date().toISOString()
        });

        const isPublic = this.auth.publicPaths.some(publicPath => {
            // Remove leading slash from public path for comparison
            const cleanPublicPath = publicPath.replace(/^\/+/, '');
            
            // Check if the path exactly matches or starts with the public path
            const isMatch = cleanPath === cleanPublicPath || 
                          cleanPath.startsWith(cleanPublicPath + '/');
            
            console.log('🔍 [AUTH CONFIG] Path comparison:', {
                path: cleanPath,
                publicPath: cleanPublicPath,
                isMatch,
                exactMatch: cleanPath === cleanPublicPath,
                startsWith: cleanPath.startsWith(cleanPublicPath + '/'),
                timestamp: new Date().toISOString()
            });
            
            return isMatch;
        });

        console.log('🔒 [AUTH CONFIG] Public path check result:', {
            path,
            cleanPath,
            isPublic,
            basePath: environment.basePath,
            fullPath: path,
            origin: window.location.origin,
            timestamp: new Date().toISOString()
        });

        return isPublic;
    },

    getLoginUrl() {
        const url = this.getFullUrl(this.auth.loginPath);
        console.log('🔑 [AUTH CONFIG] Login URL:', { 
            url,
            path: this.auth.loginPath,
            isLocal: this.isLocal,
            origin: window.location.origin,
            timestamp: new Date().toISOString()
        });
        return url;
    },

    getDefaultRedirectUrl() {
        const url = this.getFullUrl(this.auth.defaultRedirect);
        console.log('↪️ [AUTH CONFIG] Default redirect URL:', { 
            url,
            path: this.auth.defaultRedirect,
            isLocal: this.isLocal,
            origin: window.location.origin,
            timestamp: new Date().toISOString()
        });
        return url;
    },

    getRedirectUrl() {
        const url = this.getFullUrl(this.auth.callbackPath);
        console.log('↩️ [AUTH CONFIG] Redirect URL:', { 
            url,
            path: this.auth.callbackPath,
            isLocal: this.isLocal,
            origin: window.location.origin,
            timestamp: new Date().toISOString()
        });

        // Validate URL before returning
        try {
            const parsed = new URL(url);
            console.log('✅ [AUTH CONFIG] Redirect URL validated:', {
                url: parsed.href,
                protocol: parsed.protocol,
                hostname: parsed.hostname,
                pathname: parsed.pathname,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.log('❌ [AUTH CONFIG] Invalid redirect URL:', {
                url,
                error: error.message,
                origin: window.location.origin,
                timestamp: new Date().toISOString()
            });
            throw error;
        }

        return url;
    },

    // Helper to get full URL for any path
    getFullUrl(path) {
        console.log('🔧 [PATH DEBUG] Building full URL:', {
            inputPath: path,
            isLocal: this.isLocal,
            basePath: environment.basePath,
            origin: window.location.origin,
            timestamp: new Date().toISOString()
        });

        if (!path) return '';
        
        // If it's already a full URL, validate and return it
        if (path.startsWith('http://') || path.startsWith('https://')) {
            try {
                const parsed = new URL(path);
                console.log('✅ [PATH DEBUG] Using existing full URL:', { 
                    url: parsed.href,
                    protocol: parsed.protocol,
                    hostname: parsed.hostname,
                    pathname: parsed.pathname,
                    timestamp: new Date().toISOString()
                });
                return path;
            } catch (error) {
                console.log('❌ [PATH DEBUG] Invalid existing URL:', {
                    path,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
                throw error;
            }
        }

        // Remove leading and trailing slashes
        const cleanPath = path.replace(/^\/+|\/+$/g, '');
        
        // Build full URL using window.location.origin
        const fullUrl = `${window.location.origin}/${cleanPath}`;
        
        // Validate the generated URL
        try {
            const parsed = new URL(fullUrl);
            console.log('✅ [PATH DEBUG] Generated full URL:', {
                input: path,
                cleaned: cleanPath,
                origin: window.location.origin,
                fullUrl: parsed.href,
                protocol: parsed.protocol,
                hostname: parsed.hostname,
                pathname: parsed.pathname,
                timestamp: new Date().toISOString()
            });
            return fullUrl;
        } catch (error) {
            console.log('❌ [PATH DEBUG] Invalid generated URL:', {
                fullUrl,
                error: error.message,
                origin: window.location.origin,
                timestamp: new Date().toISOString()
            });
            throw error;
        }
    },

    // Validate Supabase configuration
    validateSupabaseConfig() {
        try {
            // Validate Supabase URL
            new URL(this.supabase.url);

            // Validate anon key format
            if (!this.supabase.anonKey.match(/^eyJ.*$/)) {
                throw new Error('Invalid anon key format');
            }

            console.log('✅ [AUTH CONFIG] Supabase configuration valid:', {
                url: this.supabase.url,
                hasAnonKey: !!this.supabase.anonKey,
                timestamp: new Date().toISOString()
            });
            return true;
        } catch (error) {
            console.log('❌ [AUTH CONFIG] Invalid Supabase configuration:', {
                error: error.message,
                url: this.supabase.url,
                timestamp: new Date().toISOString()
            });
            throw error;
        }
    }
};

// Validate Supabase configuration on load
authConfig.validateSupabaseConfig();

// Attach to window object for non-module scripts
window.authConfig = authConfig;

console.log('✅ [Auth Config] Module loaded');

// Export for ES modules
export default authConfig;
