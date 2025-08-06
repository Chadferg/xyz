import express from "express";
import {
  upsertToFlowise,
  uploadToBucket,
  getDocumentStores,
  getFlowiseDocumentStores,
  getDocumentsByStore,
  getAllDocuments,
  processDocument,
  uploadMiddleware,
} from "../controllers/document-management-controller.js";

const router = express.Router();

// Route to upsert document to Flowise Document Store
// POST /api/documents/upsert-to-flowise
router.post("/documents/upsert-to-flowise", uploadMiddleware, upsertToFlowise);

// Route to upload document to Supabase bucket
// POST /api/documents/upload-to-bucket
router.post("/documents/upload-to-bucket", uploadMiddleware, uploadToBucket);

// Route to get all active document stores (local + Flowise)
// GET /api/documents/stores
router.get("/documents/stores", getDocumentStores);

// Route to get Flowise document stores directly
// GET /api/documents/flowise-stores
router.get("/documents/flowise-stores", getFlowiseDocumentStores);

// Route to get all documents from doccontrol table
// GET /api/documents/all
router.get("/documents/all", getAllDocuments);

// Route to get documents by store ID
// GET /api/documents/stores/:storeId/documents
router.get("/documents/stores/:storeId/documents", getDocumentsByStore);

// Route to process document using alternative pipeline
// POST /api/documents/process
router.post("/documents/process", uploadMiddleware, processDocument);

export default router;
