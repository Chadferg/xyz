import express from 'express';
import uiSettingsController from '../controllers/ui-settings-controller.js';

const router = express.Router();

// Route to get a specific modal configuration by modal_key and optional sector
// Example: GET /api/modals/A-0300-01-001-modal-upsert-url/construction
router.get('/modals/:modal_key/:sector?', uiSettingsController.getModalConfiguration);

// Route to list all HTML files (existing functionality from ui-settings-controller)
router.get('/list-html-files', uiSettingsController.listHtmlFiles);

// Route to update UI settings (existing functionality from ui-settings-controller)
router.post('/update-ui-settings', uiSettingsController.updateUISettings);

export default router;
