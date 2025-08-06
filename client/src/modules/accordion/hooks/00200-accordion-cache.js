import { useMemo, useCallback } from 'react';

export const useAccordionCache = () => {
  const cache = useMemo(() => new Map(), []);
  
  const getCachedDescription = useCallback((key) => {
    const cached = cache.get(key);
    if (cached) {
      console.log("[Accordion Cache] Cache hit for:", key);
      // Check if cache is still valid (24 hours)
      const isValid = Date.now() - cached.timestamp < 24 * 60 * 60 * 1000;
      if (isValid) {
        return cached.description;
      } else {
        console.log("[Accordion Cache] Cache expired for:", key);
        cache.delete(key);
      }
    }
    return null;
  }, [cache]);

  const setCachedDescription = useCallback((key, description) => {
    console.log("[Accordion Cache] Caching description for:", key);
    cache.set(key, {
      description,
      timestamp: Date.now()
    });
  }, [cache]);

  const clearCache = useCallback(() => {
    console.log("[Accordion Cache] Clearing cache");
    cache.clear();
  }, [cache]);

  const getCacheSize = useCallback(() => {
    return cache.size;
  }, [cache]);

  const validateCache = useCallback(() => {
    console.log("[Accordion Cache] Validating cache");
    const now = Date.now();
    let invalidCount = 0;
    
    cache.forEach((value, key) => {
      if (now - value.timestamp >= 24 * 60 * 60 * 1000) {
        cache.delete(key);
        invalidCount++;
      }
    });

    if (invalidCount > 0) {
      console.log(`[Accordion Cache] Removed ${invalidCount} expired entries`);
    }
  }, [cache]);

  return {
    getCachedDescription,
    setCachedDescription,
    clearCache,
    getCacheSize,
    validateCache
  };
};
