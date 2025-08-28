import express from 'express';
import {
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset,
  getWorkOrders,
  getWorkOrderById,
  createWorkOrder,
  updateWorkOrder,
  deleteWorkOrder,
  getMaintenanceSchedules,
  getMaintenanceScheduleById,
  createMaintenanceSchedule,
  updateMaintenanceSchedule,
  deleteMaintenanceSchedule,
  getMaintenanceHistory,
  getMaintenanceHistoryById,
  createMaintenanceHistory,
  updateMaintenanceHistory,
  deleteMaintenanceHistory,
  getDashboardStats,
  searchMaintenanceEntities
} from '../controllers/maintenanceController.js';

const router = express.Router();

// Assets routes
router.get('/assets', getAssets);
router.get('/assets/:id', getAssetById);
router.post('/assets', createAsset);
router.put('/assets/:id', updateAsset);
router.delete('/assets/:id', deleteAsset);

// Work Orders routes
router.get('/work-orders', getWorkOrders);
router.get('/work-orders/:id', getWorkOrderById);
router.post('/work-orders', createWorkOrder);
router.put('/work-orders/:id', updateWorkOrder);
router.delete('/work-orders/:id', deleteWorkOrder);

// Maintenance Schedules routes
router.get('/schedules', getMaintenanceSchedules);
router.get('/schedules/:id', getMaintenanceScheduleById);
router.post('/schedules', createMaintenanceSchedule);
router.put('/schedules/:id', updateMaintenanceSchedule);
router.delete('/schedules/:id', deleteMaintenanceSchedule);

// Maintenance History routes
router.get('/history', getMaintenanceHistory);
router.get('/history/:id', getMaintenanceHistoryById);
router.post('/history', createMaintenanceHistory);
router.put('/history/:id', updateMaintenanceHistory);
router.delete('/history/:id', deleteMaintenanceHistory);

// Dashboard and analytics routes
router.get('/dashboard-stats', getDashboardStats);

// Search route
router.get('/search', searchMaintenanceEntities);

// Maintenance analysis agent endpoint
router.post('/agents/maintenance-analysis', async (req, res) => {
  try {
    const systemMessage = `Analyse equipment maintenance data and provide insights...
    CRITICAL: MUST start with MAINTENANCE ANALYSIS and end with MAINTENANCE RECOMMENDATION`;
    
    const { maintenanceData } = req.body;
    // Actual maintenance analysis implementation would go here
    res.json({ 
      analysis: "Complete maintenance analysis results",
      recommendation: "Maintenance recommendation based on analysis",
      insights: "Key maintenance insights and trends"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Equipment health monitoring agent endpoint
router.post('/agents/equipment-health', async (req, res) => {
  try {
    const systemMessage = `Monitor equipment health and predict maintenance needs...
    CRITICAL: MUST start with HEALTH MONITORING and end with PREDICTIVE RECOMMENDATIONS`;
    
    const { equipmentData } = req.body;
    // Actual equipment health monitoring implementation would go here
    res.json({ 
      healthStatus: "Overall equipment health status",
      predictions: "Predictive maintenance recommendations",
      alerts: "Critical equipment alerts"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Maintenance report generation agent endpoint
router.post('/agents/maintenance-reports', async (req, res) => {
  try {
    const systemMessage = `Generate maintenance reports and analyze performance...
    CRITICAL: MUST start with MAINTENANCE REPORTING and end with REPORT SUMMARY`;
    
    const { reportData } = req.body;
    // Actual maintenance report generation implementation would go here
    res.json({ 
      report: "Complete maintenance report",
      metrics: "Key performance indicators",
      recommendations: "Maintenance improvement recommendations"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
