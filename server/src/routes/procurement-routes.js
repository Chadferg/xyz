import express from 'express';
import {
  getSuppliers,
  getActiveSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getContractors,
  getActiveContractors,
  getContractorById,
  createContractor,
  updateContractor,
  deleteContractor,
  getConsultants,
  getActiveConsultants,
  getConsultantById,
  createConsultant,
  updateConsultant,
  deleteConsultant,
  searchProcurementEntities
} from '../controllers/procurementController.js';

const router = express.Router();

// Suppliers routes
router.get('/suppliers', getSuppliers);
router.get('/suppliers/active', getActiveSuppliers);
router.get('/suppliers/:id', getSupplierById);
router.post('/suppliers', createSupplier);
router.put('/suppliers/:id', updateSupplier);
router.delete('/suppliers/:id', deleteSupplier);

// Contractors routes
router.get('/contractors', getContractors);
router.get('/contractors/active', getActiveContractors);
router.get('/contractors/:id', getContractorById);
router.post('/contractors', createContractor);
router.put('/contractors/:id', updateContractor);
router.delete('/contractors/:id', deleteContractor);

// Consultants routes
router.get('/consultants', getConsultants);
router.get('/consultants/active', getActiveConsultants);
router.get('/consultants/:id', getConsultantById);
router.post('/consultants', createConsultant);
router.put('/consultants/:id', updateConsultant);
router.delete('/consultants/:id', deleteConsultant);

// Search route
router.get('/search', searchProcurementEntities);

export default router;
