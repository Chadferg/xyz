import api from './api.js';

// Assets API functions
export const getAssets = async () => {
  try {
    const response = await api.get('/maintenance/assets');
    return response.data;
  } catch (error) {
    console.error('Error fetching assets:', error);
    throw error;
  }
};

export const getAssetById = async (id) => {
  try {
    const response = await api.get(`/maintenance/assets/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching asset by ID:', error);
    throw error;
  }
};

export const createAsset = async (assetData) => {
  try {
    const response = await api.post('/maintenance/assets', assetData);
    return response.data;
  } catch (error) {
    console.error('Error creating asset:', error);
    throw error;
  }
};

export const updateAsset = async (id, assetData) => {
  try {
    const response = await api.put(`/maintenance/assets/${id}`, assetData);
    return response.data;
  } catch (error) {
    console.error('Error updating asset:', error);
    throw error;
  }
};

export const deleteAsset = async (id) => {
  try {
    await api.delete(`/maintenance/assets/${id}`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting asset:', error);
    throw error;
  }
};

// Work Orders API functions
export const getWorkOrders = async () => {
  try {
    const response = await api.get('/maintenance/work-orders');
    return response.data;
  } catch (error) {
    console.error('Error fetching work orders:', error);
    throw error;
  }
};

export const getWorkOrderById = async (id) => {
  try {
    const response = await api.get(`/maintenance/work-orders/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching work order by ID:', error);
    throw error;
  }
};

export const createWorkOrder = async (workOrderData) => {
  try {
    const response = await api.post('/maintenance/work-orders', workOrderData);
    return response.data;
  } catch (error) {
    console.error('Error creating work order:', error);
    throw error;
  }
};

export const updateWorkOrder = async (id, workOrderData) => {
  try {
    const response = await api.put(`/maintenance/work-orders/${id}`, workOrderData);
    return response.data;
  } catch (error) {
    console.error('Error updating work order:', error);
    throw error;
  }
};

export const deleteWorkOrder = async (id) => {
  try {
    await api.delete(`/maintenance/work-orders/${id}`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting work order:', error);
    throw error;
  }
};

// Maintenance Schedules API functions
export const getMaintenanceSchedules = async () => {
  try {
    const response = await api.get('/maintenance/schedules');
    return response.data;
  } catch (error) {
    console.error('Error fetching maintenance schedules:', error);
    throw error;
  }
};

export const getMaintenanceScheduleById = async (id) => {
  try {
    const response = await api.get(`/maintenance/schedules/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching maintenance schedule by ID:', error);
    throw error;
  }
};

export const createMaintenanceSchedule = async (scheduleData) => {
  try {
    const response = await api.post('/maintenance/schedules', scheduleData);
    return response.data;
  } catch (error) {
    console.error('Error creating maintenance schedule:', error);
    throw error;
  }
};

export const updateMaintenanceSchedule = async (id, scheduleData) => {
  try {
    const response = await api.put(`/maintenance/schedules/${id}`, scheduleData);
    return response.data;
  } catch (error) {
    console.error('Error updating maintenance schedule:', error);
    throw error;
  }
};

export const deleteMaintenanceSchedule = async (id) => {
  try {
    await api.delete(`/maintenance/schedules/${id}`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting maintenance schedule:', error);
    throw error;
  }
};

// Maintenance History API functions
export const getMaintenanceHistory = async () => {
  try {
    const response = await api.get('/maintenance/history');
    return response.data;
  } catch (error) {
    console.error('Error fetching maintenance history:', error);
    throw error;
  }
};

export const getMaintenanceHistoryById = async (id) => {
  try {
    const response = await api.get(`/maintenance/history/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching maintenance history by ID:', error);
    throw error;
  }
};

export const createMaintenanceHistory = async (historyData) => {
  try {
    const response = await api.post('/maintenance/history', historyData);
    return response.data;
  } catch (error) {
    console.error('Error creating maintenance history:', error);
    throw error;
  }
};

export const updateMaintenanceHistory = async (id, historyData) => {
  try {
    const response = await api.put(`/maintenance/history/${id}`, historyData);
    return response.data;
  } catch (error) {
    console.error('Error updating maintenance history:', error);
    throw error;
  }
};

export const deleteMaintenanceHistory = async (id) => {
  try {
    await api.delete(`/maintenance/history/${id}`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting maintenance history:', error);
    throw error;
  }
};

// Dashboard and Analytics API functions
export const getDashboardStats = async () => {
  try {
    const response = await api.get('/maintenance/dashboard-stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

// Search API function
export const searchMaintenanceEntities = async (query, type = 'assets') => {
  try {
    const response = await api.get('/maintenance/search', {
      params: { query, type }
    });
    return response.data;
  } catch (error) {
    console.error('Error searching maintenance entities:', error);
    throw error;
  }
};

// Agent API functions
export const getMaintenanceAnalysis = async (maintenanceData) => {
  try {
    const response = await api.post('/maintenance/agents/maintenance-analysis', {
      maintenanceData
    });
    return response.data;
  } catch (error) {
    console.error('Error getting maintenance analysis:', error);
    throw error;
  }
};

export const getEquipmentHealth = async (equipmentData) => {
  try {
    const response = await api.post('/maintenance/agents/equipment-health', {
      equipmentData
    });
    return response.data;
  } catch (error) {
    console.error('Error getting equipment health:', error);
    throw error;
  }
};

export const generateMaintenanceReport = async (reportData) => {
  try {
    const response = await api.post('/maintenance/agents/maintenance-reports', {
      reportData
    });
    return response.data;
  } catch (error) {
    console.error('Error generating maintenance report:', error);
    throw error;
  }
};

// Utility functions
export const getAssetStatusOptions = () => [
  'Operational',
  'Under Maintenance', 
  'Breakdown',
  'Decommissioned'
];

export const getWorkOrderTypeOptions = () => [
  'Emergency',
  'Corrective',
  'Preventive', 
  'Inspection'
];

export const getWorkOrderPriorityOptions = () => [
  'Critical',
  'High',
  'Medium',
  'Low'
];

export const getWorkOrderStatusOptions = () => [
  'Open',
  'Assigned',
  'In Progress',
  'Completed',
  'Cancelled'
];

export const getMaintenanceScheduleStatusOptions = () => [
  'Active',
  'Inactive',
  'Overdue'
];

export const getMaintenanceTypeOptions = () => [
  'Weekly',
  'Monthly',
  'Quarterly',
  'Annual',
  'Hours-based'
];

// Export default object with all functions
const maintenanceService = {
  // Assets
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset,
  
  // Work Orders
  getWorkOrders,
  getWorkOrderById,
  createWorkOrder,
  updateWorkOrder,
  deleteWorkOrder,
  
  // Maintenance Schedules
  getMaintenanceSchedules,
  getMaintenanceScheduleById,
  createMaintenanceSchedule,
  updateMaintenanceSchedule,
  deleteMaintenanceSchedule,
  
  // Maintenance History
  getMaintenanceHistory,
  getMaintenanceHistoryById,
  createMaintenanceHistory,
  updateMaintenanceHistory,
  deleteMaintenanceHistory,
  
  // Dashboard and Analytics
  getDashboardStats,
  searchMaintenanceEntities,
  
  // Agents
  getMaintenanceAnalysis,
  getEquipmentHealth,
  generateMaintenanceReport,
  
  // Utility functions
  getAssetStatusOptions,
  getWorkOrderTypeOptions,
  getWorkOrderPriorityOptions,
  getWorkOrderStatusOptions,
  getMaintenanceScheduleStatusOptions,
  getMaintenanceTypeOptions
};

export default maintenanceService;
