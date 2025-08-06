import express from 'express';
import { analyzeDocument, getAnalysisStatus, uploadMiddleware } from '../controllers/aiDocumentAnalysisController.js';

const router = express.Router();

// AI Document Analysis endpoint
router.post('/ai/document-analysis', uploadMiddleware, analyzeDocument);

// Get analysis status endpoint
router.get('/ai/document-analysis/status/:analysisId', getAnalysisStatus);

export default router;
