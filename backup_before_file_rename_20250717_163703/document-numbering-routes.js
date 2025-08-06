import express from 'express';
import {
  getDocumentTypes,
  generateDocumentNumber,
  previewDocumentNumber,
  getMethodologies,
  createDocumentType,
  updateDocumentType,
  getPatterns,
  getPattern,
  savePattern,
  previewPattern,
  getNumberingComponents,
  getNumberingConfig,
  saveNumberingConfig,
  registerTemporaryUpload,
  getTemporaryUploads,
  cleanupExpiredUploads
} from '../controllers/documentNumberingController.js';

const router = express.Router();

// Document types
router.get('/types', getDocumentTypes);
router.post('/document-types', createDocumentType);
router.put('/document-types/:id', updateDocumentType);

// Number generation
router.post('/generate', generateDocumentNumber);
router.get('/preview', previewDocumentNumber);

// Methodologies
router.get('/methodologies', getMethodologies);

// Patterns
router.get('/patterns', getPatterns);
router.get('/patterns/:id', getPattern);
router.post('/patterns', savePattern);
router.post('/patterns/preview', previewPattern);

// Configuration
router.get('/config/components', getNumberingComponents);
router.get('/config', getNumberingConfig);
router.post('/config', saveNumberingConfig);

// Temporary uploads
router.post('/temporary-upload', registerTemporaryUpload);
router.get('/temporary-uploads', getTemporaryUploads);
router.post('/cleanup-expired', cleanupExpiredUploads);

export default router;
