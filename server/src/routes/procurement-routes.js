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

// Chatbot analysis endpoint
router.post('/analysis', async (req, res) => {
  try {
    const systemMessage = `Analyse supplier data and market intelligence...
    CRITICAL: MUST start with SUPPLIER RESEARCH and end with PROCUREMENT RECOMMENDATION`;
    
    const { documents } = req.body;
    // Actual analysis implementation would go here
    res.json({ analysis: "Sample analysis response" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Supplier analysis agent endpoint
router.post('/agents/supplier-analysis', async (req, res) => {
  try {
    const systemMessage = `Analyse supplier data and market intelligence...
    CRITICAL: MUST start with SUPPLIER RESEARCH and end with PROCUREMENT RECOMMENDATION`;
    
    const { supplierData } = req.body;
    // Actual supplier analysis implementation would go here
    res.json({ 
      analysis: "Complete supplier analysis results",
      recommendation: "Procurement recommendation based on analysis"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Report generation agent endpoint
router.post('/agents/report-generation', async (req, res) => {
  try {
    const systemMessage = `Generate procurement reports and analyze spending patterns...
    CRITICAL: MUST start with PROCUREMENT ANALYSIS and end with REPORT SUMMARY`;
    
    const { reportData } = req.body;
    // Actual report generation implementation would go here
    res.json({ 
      report: "Complete procurement report",
      insights: "Key procurement insights and recommendations"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
