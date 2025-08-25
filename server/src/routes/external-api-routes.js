import express from 'express';
import ExternalApiController from '../controllers/externalApiController.js';

const router = express.Router();

// GET /api/external-apis - Get all external API configurations
router.get('/', ExternalApiController.getConfigurations);

// GET /api/external-apis/provider/:provider - Get configurations by provider
router.get('/provider/:provider', ExternalApiController.getConfigurationsByProvider);

// GET /api/external-apis/:id - Get a specific configuration by ID
router.get('/:id', ExternalApiController.getConfigurationById);

// POST /api/external-apis - Create a new external API configuration
router.post('/', ExternalApiController.createConfiguration);

// PUT /api/external-apis/:id - Update an existing configuration
router.put('/:id', ExternalApiController.updateConfiguration);

// DELETE /api/external-apis/:id - Delete a configuration
router.delete('/:id', ExternalApiController.deleteConfiguration);

// POST /api/external-apis/test/:id - Test an external API configuration
router.post('/test/:id', ExternalApiController.testConfiguration);

export default router;
