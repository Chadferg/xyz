// server/src/routes/agents-routes.js
import express from 'express';
import multer from 'multer';
import DrawingAnalysisController from '../controllers/drawingAnalysisController.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage(); // Store files in memory for processing
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB per file
    files: 2 // Maximum 2 files
  },
  fileFilter: (req, file, cb) => {
    // Accept PDF and DWG files
    if (
      file.mimetype === 'application/pdf' ||
      file.mimetype === 'application/acad' ||
      file.mimetype === 'application/dwg' ||
      file.originalname.toLowerCase().endsWith('.pdf') ||
      file.originalname.toLowerCase().endsWith('.dwg')
    ) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.originalname}. Only PDF and DWG files are allowed.`));
    }
  }
});

// POST /api/agents/drawing-analysis - Drawing comparison analysis
router.post('/drawing-analysis', upload.fields([
  { name: 'file1', maxCount: 1 },
  { name: 'file2', maxCount: 1 }
]), async (req, res, next) => {
  try {
    console.log('📄 [AgentsRoutes] Drawing analysis request received');

    // Convert multer fields to array
    const files = [];
    if (req.files.file1 && req.files.file1.length > 0) {
      files.push(req.files.file1[0]);
    }
    if (req.files.file2 && req.files.file2.length > 0) {
      files.push(req.files.file2[0]);
    }

    // Add files to req object for the controller
    req.files = files;

    await DrawingAnalysisController.analyzeDrawingAgent(req, res);
  } catch (error) {
    console.error('❌ [AgentsRoutes] Error in drawing analysis route:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Failed to process drawing analysis request'
    });
  }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File too large',
        message: 'File size exceeds the maximum limit of 50MB per file'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: 'Too many files',
        message: 'Maximum of 2 files allowed'
      });
    }
  }

  if (error.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      error: 'Invalid file type',
      message: error.message
    });
  }

  console.error('❌ [AgentsRoutes] Multer error:', error);
  res.status(500).json({
    success: false,
    error: error.message,
    message: 'File upload failed'
  });
});

export default router;
