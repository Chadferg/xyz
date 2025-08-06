import express from 'express';
import { 
    getOrganisations, 
    getActiveOrganisations, 
    getOrganisationsBySector,
    createOrganisation,
    updateOrganisation,
    deleteOrganisation
} from '../controllers/organisations.js';

const router = express.Router();

// GET /api/organisations - Get all organisations
router.get('/', getOrganisations);

// GET /api/organisations/active - Get active organisations only
router.get('/active', getActiveOrganisations);

// GET /api/organisations/sector/:sectorId - Get organisations by sector
router.get('/sector/:sectorId', getOrganisationsBySector);

// POST /api/organisations - Create new organisation
router.post('/', createOrganisation);

// PUT /api/organisations/:id - Update organisation
router.put('/:id', updateOrganisation);

// DELETE /api/organisations/:id - Delete organisation
router.delete('/:id', deleteOrganisation);

export default router;
