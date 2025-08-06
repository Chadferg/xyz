import express from 'express';
import fs from 'fs/promises';
import path from 'path';

const router = express.Router();
const __dirname = path.dirname(new URL(import.meta.url).pathname);
const projectRoot = path.resolve(__dirname, '../../..'); // Assuming server/src/routes is the structure

// Helper to download a file
const sendFileForDownload = async (res, filename) => {
  try {
    // Basic security: prevent directory traversal
    if (filename.includes('..')) {
      return res.status(400).send('Invalid filename.');
    }
    const filePath = path.join(projectRoot, filename);
    await fs.access(filePath); // Check if file exists
    res.download(filePath);
  } catch (error) {
    console.error(`Error downloading ${filename}:`, error);
    res.status(404).send('File not found.');
  }
};

// Route for downloading documentation and tools
router.get('/download', (req, res) => {
  const { file } = req.query;
  if (!file) {
    return res.status(400).send('File query parameter is required.');
  }
  sendFileForDownload(res, file);
});

// Placeholder for validating structure
router.get('/validate', (req, res) => {
  console.log('Validating contributor structure...');
  res.status(200).send('Validation check initiated. See server logs for details.');
});

// Placeholder for switching tasks
router.get('/switch-task', (req, res) => {
  console.log('Switching task...');
  res.status(200).send('Task switching initiated. See server logs for details.');
});

// Placeholder for building and serving
router.get('/build', (req, res) => {
  console.log('Building and serving...');
  res.status(200).send('Build process initiated. See server logs for details.');
});

export default router;
