import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Helper to get the absolute path to the client's src directory
const getClientSrcPath = () => {
  // Assuming server/src/routes is two levels deep from the project root
  return path.join(__dirname, '..', '..', '..', 'client', 'src');
};

// Helper to get the absolute path to the ui-display-mappings file
const getUiDisplayMappingsPath = () => {
  return path.join(getClientSrcPath(), 'common', 'js', 'config', '00200-ui-display-mappings.js');
};

router.post('/delete-page', async (req, res) => {
  console.log("[DeletePageRoute] DELETE request received");
  console.log("[DeletePageRoute] Full request body:", JSON.stringify(req.body, null, 2));
  
  const { pagePrefix } = req.body; // e.g., "00100" for 00100-HomePage.js
  
  console.log("[DeletePageRoute] pagePrefix:", pagePrefix);
  console.log("[DeletePageRoute] pagePrefix type:", typeof pagePrefix);
  console.log("[DeletePageRoute] pagePrefix length:", pagePrefix?.length);

  if (!pagePrefix) {
    console.log("[DeletePageRoute] Validation failed - no page prefix provided");
    return res.status(400).json({ error: 'Page prefix is required.' });
  }

  const pageNumber = parseInt(pagePrefix, 10);
  console.log("[DeletePageRoute] Parsed pageNumber:", pageNumber);
  console.log("[DeletePageRoute] pageNumber validation - isNaN:", isNaN(pageNumber));
  console.log("[DeletePageRoute] pageNumber validation - range check:", pageNumber < 0 || pageNumber > 99999);
  
  if (isNaN(pageNumber) || pageNumber < 0 || pageNumber > 99999) {
    console.log("[DeletePageRoute] Validation failed - invalid page prefix format");
    return res.status(400).json({ error: 'Invalid page prefix. Must be a 5-digit number.' });
  }

  try {
    console.log("[DeletePageRoute] Starting deletion process for pagePrefix:", pagePrefix);
    
    // 1. Read the ui-display-mappings file
    const mappingsPath = getUiDisplayMappingsPath();
    console.log("[DeletePageRoute] UI mappings file path:", mappingsPath);
    
    let mappingsContent = await fs.readFile(mappingsPath, 'utf8');
    console.log("[DeletePageRoute] Successfully read mappings file, content length:", mappingsContent.length);

    // 2. Find and remove the page from sectionMappings
    let updatedMappingsContent = mappingsContent;
    let pageFoundAndRemoved = false;

    // Regex to find sectionMappings object and capture only the object literal part
    const sectionMappingsRegex = /export\s+const\s+sectionMappings\s*=\s*(\{[\s\S]*?\});/m;
    const match = mappingsContent.match(sectionMappingsRegex);
    console.log("[DeletePageRoute] Regex match found:", !!match);

    if (match) {
      console.log("[DeletePageRoute] Processing sectionMappings object");
      let sectionMappingsObjectString = match[1]; // This will capture only the { ... } part
      console.log("[DeletePageRoute] sectionMappings object string length:", sectionMappingsObjectString.length);
      
      let originalSectionMappings;
      try {
        // Attempt to parse as JSON. This assumes the object string is valid JSON.
        // If it contains comments or unquoted keys, this will fail.
        originalSectionMappings = JSON.parse(sectionMappingsObjectString);
      } catch (jsonParseError) {
        console.warn("[DeletePageRoute] JSON.parse failed, attempting eval as fallback (less safe):", jsonParseError.message);
        // Fallback to eval if JSON.parse fails, but this is less safe
        originalSectionMappings = eval(`(${sectionMappingsObjectString})`);
      }
      console.log("[DeletePageRoute] Parsed sectionMappings, sections count:", Object.keys(originalSectionMappings).length);

      let newSectionMappings = { ...originalSectionMappings };
      let pageFileName = null;

      // Iterate through sections to find and remove the page
      console.log("[DeletePageRoute] Searching for page with prefix:", pagePrefix);
      for (const sectionKey in newSectionMappings) {
        if (newSectionMappings[sectionKey].links) {
          const originalLinks = newSectionMappings[sectionKey].links;
          console.log(`[DeletePageRoute] Checking section ${sectionKey} with ${originalLinks.length} links`);
          
          const filteredLinks = originalLinks.filter(link => {
            const linkPrefix = link.split('-')[0];
            console.log(`[DeletePageRoute] Checking link: ${link}, prefix: ${linkPrefix}`);
            if (linkPrefix === pagePrefix) {
              pageFileName = link; // Store the full file name for deletion
              pageFoundAndRemoved = true;
              console.log(`[DeletePageRoute] FOUND page to delete: ${link} in section ${sectionKey}`);
              return false; // Remove this link
            }
            return true;
          });
          
          if (filteredLinks.length !== originalLinks.length) {
            console.log(`[DeletePageRoute] Section ${sectionKey} links reduced from ${originalLinks.length} to ${filteredLinks.length}`);
          }
          newSectionMappings[sectionKey].links = filteredLinks;
        }
      }

      console.log("[DeletePageRoute] Page search complete. Found and removed:", pageFoundAndRemoved);
      console.log("[DeletePageRoute] Page file name found:", pageFileName);
      
      if (pageFoundAndRemoved) {
        // Convert the modified object back to a string
        console.log("[DeletePageRoute] Converting modified mappings back to string");
        const newSectionMappingsString = `export const sectionMappings = ${JSON.stringify(newSectionMappings, null, 2)};`;
        updatedMappingsContent = mappingsContent.replace(sectionMappingsRegex, newSectionMappingsString);
        
        console.log("[DeletePageRoute] Writing updated mappings file");
        await fs.writeFile(mappingsPath, updatedMappingsContent, 'utf8');
        console.log(`[DeletePageRoute] Successfully removed page ${pagePrefix} from ${mappingsPath}`);
      } else {
        console.log(`[DeletePageRoute] Page with prefix ${pagePrefix} not found in sectionMappings.`);
      }
    } else {
      console.warn('[DeletePageRoute] Could not find sectionMappings in 00200-ui-display-mappings.js');
    }

    // 3. Delete associated page files (HTML, JS, CSS, PNG)
    console.log("[DeletePageRoute] Starting file deletion process");
    
    // Find the actual directory name (e.g., 00100-home-page) based on prefix
    const parentDir = path.join(getClientSrcPath(), 'pages');
    const pageDirCandidates = await fs.readdir(parentDir, { withFileTypes: true });
    const targetDirEntry = pageDirCandidates.find(dirent => 
      dirent.isDirectory() && dirent.name.startsWith(pagePrefix + '-')
    );

    let fullPageSlug = null;
    if (targetDirEntry) {
      fullPageSlug = targetDirEntry.name;
      const fullPageDirPath = path.join(parentDir, fullPageSlug);
      try {
        console.log(`[DeletePageRoute] Attempting to delete page directory: ${fullPageDirPath}`);
        await fs.rm(fullPageDirPath, { recursive: true, force: true });
        console.log(`[DeletePageRoute] Successfully deleted page directory: ${fullPageDirPath}`);
      } catch (dirDeleteErr) {
        if (dirDeleteErr.code === 'ENOENT') {
          console.log(`[DeletePageRoute] Page directory not found (already deleted or never existed): ${fullPageDirPath}`);
        } else {
          console.error(`[DeletePageRoute] Failed to delete page directory ${fullPageDirPath}:`, dirDeleteErr);
          throw dirDeleteErr; // Re-throw to trigger 500 error
        }
      }
    } else {
      console.warn(`[DeletePageRoute] Directory for page prefix ${pagePrefix} not found. Skipping page directory deletion.`);
    }

    // Derive baseFileName from fullPageSlug if available, otherwise use a fallback for legacy checks
    const baseFileName = fullPageSlug ? fullPageSlug : `${pagePrefix}-unknown-page`;

    // Delete associated CSS directory (if fullPageSlug was found)
    if (fullPageSlug) {
      const commonCssPagesDir = path.join(getClientSrcPath(), 'common', 'css', 'pages');
      const fullPageCssDirPath = path.join(commonCssPagesDir, fullPageSlug); // Use fullPageSlug directly
      
      try {
        console.log(`[DeletePageRoute] Attempting to delete CSS directory: ${fullPageCssDirPath}`);
        await fs.rm(fullPageCssDirPath, { recursive: true, force: true });
        console.log(`[DeletePageRoute] Successfully deleted CSS directory: ${fullPageCssDirPath}`);
      } catch (cssDeleteErr) {
        if (cssDeleteErr.code === 'ENOENT') {
          console.log(`[DeletePageRoute] CSS directory not found (already deleted or never existed): ${fullPageCssDirPath}`);
        } else {
          console.error(`[DeletePageRoute] Failed to delete CSS directory ${fullPageCssDirPath}:`, cssDeleteErr);
          throw cssDeleteErr; // Re-throw to trigger 500 error
        }
      }
    } else {
      console.warn(`[DeletePageRoute] Cannot determine full page slug for CSS deletion. Skipping CSS directory deletion.`);
    }

    // Delete associated background image
    const defaultAssetsDir = path.join(__dirname, '..', '..', '..', 'client', 'public', 'assets', 'default');
    const imageFileName = `${pagePrefix}.png`;
    const imageFilePath = path.join(defaultAssetsDir, imageFileName);

    try {
      console.log(`[DeletePageRoute] Attempting to delete background image: ${imageFilePath}`);
      await fs.unlink(imageFilePath);
      console.log(`[DeletePageRoute] Successfully deleted background image: ${imageFilePath}`);
    } catch (imageDeleteErr) {
      if (imageDeleteErr.code === 'ENOENT') {
        console.log(`[DeletePageRoute] Background image not found (already deleted or never existed): ${imageFilePath}`);
      } else {
        console.warn(`[DeletePageRoute] Failed to delete background image ${imageFilePath}:`, imageDeleteErr);
        throw imageDeleteErr; // Re-throw to trigger 500 error
      }
    }

    // Also try to delete files directly in client/src/pages if they exist there (legacy)
    console.log("[DeletePageRoute] Checking for legacy files in pages directory");
    const possibleFiles = [
      path.join(getClientSrcPath(), 'pages', `${baseFileName}.html`),
      path.join(getClientSrcPath(), 'pages', `${baseFileName}.js`),
      path.join(getClientSrcPath(), 'pages', `${baseFileName}.css`),
      path.join(getClientSrcPath(), 'pages', `${baseFileName}.png`),
    ];
    console.log("[DeletePageRoute] Possible legacy files to check:", possibleFiles);

    for (const file of possibleFiles) {
      try {
        console.log(`[DeletePageRoute] Attempting to delete file: ${file}`);
        await fs.unlink(file);
        console.log(`[DeletePageRoute] Successfully deleted file: ${file}`);
      } catch (unlinkErr) {
        if (unlinkErr.code === 'ENOENT') {
          // File does not exist, which is fine
          console.log(`[DeletePageRoute] File not found (already deleted or never existed): ${file}`);
        } else {
          console.warn(`[DeletePageRoute] Failed to delete file ${file}:`, unlinkErr);
          // Do not re-throw for legacy files, as they might not exist and shouldn't block the main deletion
        }
      }
    }
    
    console.log("[DeletePageRoute] Deletion process completed successfully");
    res.json({
      message: `Page with prefix ${pagePrefix} and its associated files/mappings have been removed.`,
      instructions: `
        1. Verify the page is no longer accessible in the UI.
        2. Manually check the 'client/src/pages/' directory for any remaining files related to ${pagePrefix}.
        3. Manually check 'client/src/common/css/pages/' for the page's CSS directory.
        4. Manually check 'client/public/assets/default/' for the page's background image.
        5. Manually check 'client/src/common/js/config/00200-ui-display-mappings.js' to ensure the link is removed.
        6. If this page was linked to any database entries (e.g., chatbots, modals), you might need to manually update or remove those references in the database.
        7. If this page was explicitly referenced in webpack, you might need to manually update the webpack configuration.
      `,
    });
  } catch (error) {
    console.error('[DeletePageRoute] Unhandled error during page deletion:', error);
    console.error('[DeletePageRoute] Error stack:', error.stack);
    res.status(500).json({ error: 'Failed to delete page due to an unexpected server error.', details: error.message });
  }
});


export default router;
