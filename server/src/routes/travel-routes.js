import express from 'express';
import TravelController from '../controllers/travelController.js';

const router = express.Router();

// Request logging middleware for travel routes
router.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] 🌍 TRAVEL REQUEST: ${req.method} ${req.originalUrl}`);
  console.log(`[${new Date().toISOString()}] 👤 HOST: ${req.get('User-Agent')?.substring(0, 50)}...`);
  next();
});

// Travel Requests Routes
// GET /api/travel-requests - Get all travel requests for current user
router.get('/', TravelController.getTravelRequests);

// GET /api/travel-requests/:id - Get a specific travel request
router.get('/:id', TravelController.getTravelRequestById);

// POST /api/travel-requests - Create a new travel request
router.post('/', TravelController.createTravelRequest);

// PUT /api/travel-requests/:id - Update a travel request
router.put('/:id', TravelController.updateTravelRequest);

// DELETE /api/travel-requests/:id - Delete a travel request
router.delete('/:id', TravelController.deleteTravelRequest);

// Travel Templates Routes
// GET /api/travel-requests/templates - Get all travel templates for current user
router.get('/templates', TravelController.getTravelTemplates);

// POST /api/travel-requests/templates - Create a new travel template
router.post('/templates', TravelController.createTravelTemplate);

// DELETE /api/travel-requests/templates/:id - Delete a travel template
router.delete('/templates/:id', TravelController.deleteTravelTemplate);

// Health check endpoint
router.get('/health/ping', (req, res) => {
  res.json({
    success: true,
    message: 'Travel API is healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

export default router;
