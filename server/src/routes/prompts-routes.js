import express from 'express';
import PromptsController from '../controllers/promptsController.js';

const router = express.Router();

// GET /api/prompts - Get all prompts with optional filtering
router.get('/', PromptsController.getPrompts);

// GET /api/prompts/search?q=query - Search prompts (must come before :id route)
router.get('/search', PromptsController.searchPrompts);

// GET /api/prompts/:id - Get a specific prompt by ID
router.get('/:id', PromptsController.getPromptById);

// POST /api/prompts - Create a new prompt
router.post('/', PromptsController.createPrompt);

// PUT /api/prompts/:id - Update an existing prompt
router.put('/:id', PromptsController.updatePrompt);

// DELETE /api/prompts/:id - Delete a prompt
router.delete('/:id', PromptsController.deletePrompt);

// GET /api/prompts/key/:key - Get a specific prompt by key (used by PromptsService)
router.get('/key/:key', PromptsController.getPromptByKey);

export default router;
