import express from 'express';
import { testOCRConnection, getOCRCapabilities } from '../controllers/ocrController.js';

const router = express.Router();

// Test OCR provider connection
router.post('/ocr/test', testOCRConnection);

// Get OCR capabilities
router.get('/ocr/capabilities', getOCRCapabilities);

export default router;
