import express from 'express';
import { getCompanies, getActiveCompanies } from '../controllers/companies.js';

const router = express.Router();

router.get('/', getCompanies);
router.get('/active', getActiveCompanies);

export default router;
