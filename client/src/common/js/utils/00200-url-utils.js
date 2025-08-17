/**
 * @fileoverview URL Utilities for React Router Compatibility
 * Provides utilities to transform legacy .html URLs to React Router compatible paths
 */

/**
 * Transforms a legacy .html URL to a React Router compatible path
 * @param {string} url - The URL to transform (e.g., "01100-ethics.html")
 * @returns {string} - The transformed path (e.g., "ethics")
 */
export function transformLegacyUrl(url) {
  console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL START ==========');
  console.log('[URL_UTILS] Input URL:', url);
  console.log('[URL_UTILS] Input URL type:', typeof url);
  
  if (!url || typeof url !== 'string') {
    console.log('[URL_UTILS] Invalid URL input, returning as-is');
    return url;
  }

  // Remove leading slash if present
  let cleanUrl = url.startsWith('/') ? url.slice(1) : url;
  console.log('[URL_UTILS] After removing leading slash:', cleanUrl);
  
  // Remove .html extension if present
  if (cleanUrl.endsWith('.html')) {
    cleanUrl = cleanUrl.slice(0, -5);
    console.log('[URL_UTILS] After removing .html extension:', cleanUrl);
  }

  // Handle special cases and transformations
  const transformations = {
    // Home page
    '00100-home': 'home',
    
    // Authentication pages
    '00100-user-login': 'login',
    '00175-auth-callback': 'auth-callback',
    
    // Management pages
    '00155-user-management': 'user-management',
    '00165-ui-settings': 'ui-settings',
    '00170-modal-management': 'modal-management',
    
    // Timesheet and Travel Arrangements pages
    '00106-timesheet': 'timesheet',
    '00105-travel-arrangements': 'travel-arrangements',
    
    // Contributor Hub - keep the full path for React routing
    '00180-contributor-hub': '00180-contributor-hub',
    
    // Special nested pages
    '02050-information-technology/sector-management': 'information-technology/sector-management',
    
    // Chat and document pages (these might be handled differently)
    '00200-all-team-chat': 'all-team-chat',
    '00900-document-control': 'document-control',
    
    // Special case for director finance with extended prefix
    '00884-1-director-finance': 'director-finance',
  };

  console.log('[URL_UTILS] Checking for exact transformations match for:', cleanUrl);
  
  // Check for exact matches first
  if (transformations[cleanUrl]) {
    const result = transformations[cleanUrl];
    console.log('[URL_UTILS] Found exact transformation match:', cleanUrl, '->', result);
    console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL END ==========');
    return result;
  }

  // For other pages, extract the meaningful part after the number prefix
  // Handle both standard 5-digit prefixes and extended prefixes like 00884-1
  const standardMatch = cleanUrl.match(/^(\d{5})-(.+)$/);
  const extendedMatch = cleanUrl.match(/^(\d{5}-\d+)-(.+)$/);
  
  console.log('[URL_UTILS] Standard match result:', standardMatch);
  console.log('[URL_UTILS] Extended match result:', extendedMatch);
  
  const match = extendedMatch || standardMatch;
  if (match) {
    const [, prefix, name] = match;
    console.log('[URL_UTILS] Pattern match found - prefix:', prefix, 'name:', name);
    
    // Handle special cases based on prefix
    switch (prefix) {
      case '00100':
        const result1 = name === 'home' ? 'home' : name;
        console.log('[URL_UTILS] Case 00100 result:', result1);
        console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL END ==========');
        return result1;
      case '00102':
        console.log('[URL_UTILS] Case 00102 result: administration');
        console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL END ==========');
        return 'administration';
      case '00200':
        const result2 = name === 'commercial' ? 'commercial' : name;
        console.log('[URL_UTILS] Case 00200 result:', result2);
        console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL END ==========');
        return result2;
      case '00300':
        console.log('[URL_UTILS] Case 00300 result: construction');
        console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL END ==========');
        return 'construction';
      case '00884-1':
        console.log('[URL_UTILS] Case 00884-1 result: director-finance');
        console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL END ==========');
        return 'director-finance';
      default:
        // For most pages, just return the name part
        console.log('[URL_UTILS] Default case result:', name);
        console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL END ==========');
        return name;
    }
  }

  // If no transformation is needed, return as-is
  console.log('[URL_UTILS] No transformation applied, returning cleanUrl:', cleanUrl);
  console.log('[URL_UTILS] ========== TRANSFORM LEGACY URL END ==========');
  return cleanUrl;
}

/**
 * Transforms an array of legacy URLs
 * @param {string[]} urls - Array of URLs to transform
 * @returns {string[]} - Array of transformed URLs
 */
export function transformLegacyUrls(urls) {
  if (!Array.isArray(urls)) {
    return urls;
  }
  
  return urls.map(transformLegacyUrl);
}

/**
 * Creates a navigation function that handles legacy URL transformation
 * @param {Function} navigate - React Router navigate function
 * @returns {Function} - Enhanced navigate function
 */
export function createLegacyCompatibleNavigate(navigate) {
  return (url, options = {}) => {
    const transformedUrl = transformLegacyUrl(url);
    console.log('[URL Utils] Navigating:', { original: url, transformed: transformedUrl });
    // Ensure transformedUrl starts with a leading slash if it's not an external URL
    const finalUrl = transformedUrl.startsWith('http') ? transformedUrl : `/${transformedUrl}`;
    console.log('[URL Utils] Final URL passed to navigate:', finalUrl);
    return navigate(finalUrl, options);
  };
}

/**
 * Resolves a path for use in the application
 * @param {string} path - The path to resolve
 * @returns {string} - The resolved path
 */
export function resolvePath(path) {
  return transformLegacyUrl(path);
}

// Make resolvePath available globally for backward compatibility
if (typeof window !== 'undefined') {
  window.__PATH_UTILS = {
    resolvePath,
    transformLegacyUrl,
    transformLegacyUrls,
    createLegacyCompatibleNavigate
  };
}
