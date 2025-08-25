import express from 'express';
import SimpleExternalApiController from '../controllers/simpleExternalApiController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// GET /api/simple-external-apis - Get all external API configurations
router.get('/', SimpleExternalApiController.getAll);

// POST /api/simple-external-apis - Create a new external API configuration
router.post('/', SimpleExternalApiController.create);

// PUT /api/simple-external-apis/:id - Update an existing configuration
router.put('/:id', SimpleExternalApiController.update);

// DELETE /api/simple-external-apis/:id - Delete a configuration
router.delete('/:id', SimpleExternalApiController.delete);

export default router;
