import express from 'express';
import {
  listLLMConfigurations,
  getLLMConfiguration,
  createLLMConfiguration,
  updateLLMConfiguration,
  deleteLLMConfiguration,
  testLLMConfiguration,
  getDocumentTypeMappings,
  updateDocumentTypeMappings
} from '../controllers/llmConfigurationController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all LLM configurations
router.get('/', authenticate, listLLMConfigurations);

// Get single LLM configuration
router.get('/:id', authenticate, getLLMConfiguration);

// Create new LLM configuration
router.post('/', authenticate, createLLMConfiguration);

// Update LLM configuration
router.put('/:id', authenticate, updateLLMConfiguration);

// Delete LLM configuration
router.delete('/:id', authenticate, deleteLLMConfiguration);

// Test LLM configuration
router.post('/:id/test', authenticate, testLLMConfiguration);

// Document type mappings
router.get('/:id/document-types', authenticate, getDocumentTypeMappings);
router.put('/:id/document-types', authenticate, updateDocumentTypeMappings);

export default router;
