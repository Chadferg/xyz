import express from 'express';
import fs from 'node:fs/promises'; // Use promises version of fs
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define the path to the assets directory relative to this file's location
// ../../../ -> goes up from server/src/routes to the project root
// client/public/assets -> goes into client/public/assets
const assetsPath = path.resolve(__dirname, '../../../client/public/assets');

const excludedFolders = ['chatbot', 'icons', 'user']; // Folders to ignore

// GET /api/list-image-theme-folders
router.get('/list-image-theme-folders', async (req, res, next) => {
  console.log(`[API] Request received for /list-image-theme-folders`);
  console.log(`[API] Reading directory: ${assetsPath}`);

  try {
    const dirents = await fs.readdir(assetsPath, { withFileTypes: true });
    console.log(`[API] Found ${dirents.length} items in assets directory.`);

    const themeFolders = dirents
      .filter(dirent => dirent.isDirectory()) // Keep only directories
      .map(dirent => dirent.name) // Get directory names
      .filter(name => !excludedFolders.includes(name)); // Exclude specified folders

    console.log(`[API] Filtered theme folders: ${themeFolders.join(', ')}`);
    res.json(themeFolders);

  } catch (error) {
    console.error(`[API] Error reading assets directory: ${assetsPath}`, error);
    // Send detailed error back in the response for debugging
    res.status(500).json({ 
      message: "Failed to list image theme folders.",
      error: error.message, // Include the error message
      code: error.code,     // Include the error code (e.g., 'ENOENT', 'EACCES')
      path: assetsPath      // Confirm the path being accessed
    });
    // We are handling the response here, so don't call next(error)
  }
});

export default router;
