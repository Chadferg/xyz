// Disciplines Routes for Template Creation - Enhanced Version
import express from 'express';
const router = express.Router();
import { getAllDisciplines, refreshDisciplinesCacheEndpoint } from '../controllers/disciplines-controller.js';

// GET /api/disciplines - Get all disciplines for template creation dropdowns
router.get('/', getAllDisciplines);

// POST /api/disciplines/refresh - Manually refresh disciplines cache
// Useful for development and maintenance
router.post('/refresh', refreshDisciplinesCacheEndpoint);

// GET /api/disciplines/cache - Alternative to POST refresh (for browsers that don't support POST)
router.get('/refresh', refreshDisciplinesCacheEndpoint);

export default router;
