import { log } from '@common/js/other/00200-all-common.js';

/**
 * Gets the currently selected image theme from localStorage.
 * Defaults to 'default' if no theme is set.
 * @returns {string} The current image theme name.
 */
export function getCurrentImageTheme() {
  const theme = localStorage.getItem('imageTheme');
  // console.log(`[ImageThemeHelper] Retrieved theme from localStorage: ${theme}`); // Optional: for debugging
  return theme || 'default'; 
}

/**
 * Constructs the dynamic path for a themed image.
 * @param {string} imageName - The filename of the image (e.g., '0102.png', 'header.jpg').
 * @returns {string} The full path to the image within the selected theme folder (e.g., '/assets/mining/0102.png').
 */
export function getThemedImagePath(imageName, sectorId) {
  const globalTheme = getCurrentImageTheme();
  console.log(`[ImageThemeHelper] === VERBOSE LOGGING ===`);
  console.log(`[ImageThemeHelper] Function called with imageName: ${imageName}, sectorId: ${sectorId}`);
  console.log(`[ImageThemeHelper] Global theme from localStorage: ${globalTheme}`);
  // Use sectorId as theme if provided, otherwise use global theme, fallback to 'default'
  const theme = sectorId || globalTheme || 'default';
  console.log(`[ImageThemeHelper] Final theme used: ${theme}`);
  const imagePath = `/assets/${theme}/${imageName}`;
  console.log(`[ImageThemeHelper] Constructed path: ${imagePath}`);
  console.log(`[ImageThemeHelper] === END VERBOSE LOGGING ===`);
  return imagePath;
}

// Example Usage (in a component):
// import { getThemedImagePath } from '@common/js/ui/00210-image-theme-helper.js';
//
// const MyComponent = ({ pageName }) => { // Assuming pageName prop is available
//   const sectorId = pageName ? pageName.split('-')[0] : null; // Extract sectorId
//   const backgroundStyle = {
//     backgroundImage: `url(${getThemedImagePath('header.png', sectorId)})`,
//   };
//   const logoSrc = getThemedImagePath('logo.svg', sectorId);
//
//   return (
//     <div>
//       <div style={backgroundStyle}>...</div>
//       <img src={logoSrc} alt="Logo" />
//     </div>
//   );
// };

// Example Usage (in a component):
// import { getThemedImagePath } from '@common/js/ui/00210-image-theme-helper.js';
//
// const MyComponent = ({ pageName }) => { // Assuming pageName prop is available
//   const sectorId = pageName ? pageName.split('-')[0] : null; // Extract sectorId
//   const backgroundStyle = {
//     backgroundImage: `url(${getThemedImagePath('header.png', sectorId)})`,
//   };
//   const logoSrc = getThemedImagePath('logo.svg', sectorId);
//
//   return (
//     <div>
//       <div style={backgroundStyle}>...</div>
//       <img src={logoSrc} alt="Logo" />
//     </div>
//   );
// };
