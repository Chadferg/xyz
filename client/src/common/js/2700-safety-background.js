/**
 * Safety Background Initialization
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

export const initSafetyBackground = () => {
  const container = document.querySelector('.bg-container');
  if (!container) {
    console.error('Background container not found');
    return;
  }

  // Set fallback background color
  container.style.backgroundColor = '#f5f5f5';
};
