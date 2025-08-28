import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { getSupabaseClient } from '../utils/supabaseClient.js';

dotenv.config();

// Get Supabase client
const supabaseClient = getSupabaseClient();

// Generic function to get maintenance entities with proper error handling
async function getMaintenanceEntities(tableName, req, res) {
  try {
    const { data, error } = await supabaseClient
      .from(tableName)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`Error fetching ${tableName}:`, error);
      return res.status(500).json({ error: `Failed to fetch ${tableName}` });
    }

    res.json({ data });
  } catch (err) {
    console.error(`Server error fetching ${tableName}:`, err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Generic function to get maintenance entity by ID
async function getMaintenanceEntityById(tableName, req, res) {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabaseClient
      .from(tableName)
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error(`Error fetching ${tableName} by ID:`, error);
      return res.status(500).json({ error: `Failed to fetch ${tableName}` });
    }

    if (!data) {
      return res.status(404).json({ error: `${tableName} not found` });
    }

    res.json({ data });
  } catch (err) {
    console.error(`Server error fetching ${tableName} by ID:`, err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Generic function to create maintenance entity
async function createMaintenanceEntity(tableName, req, res) {
  try {
    const entityData = req.body;
    
    const { data, error } = await supabaseClient
      .from(tableName)
      .insert([entityData])
      .select();

    if (error) {
      console.error(`Error creating ${tableName}:`, error);
      return res.status(500).json({ error: `Failed to create ${tableName}` });
    }

    res.status(201).json({ data: data[0] });
  } catch (err) {
    console.error(`Server error creating ${tableName}:`, err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Generic function to update maintenance entity
async function updateMaintenanceEntity(tableName, req, res) {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const { data, error } = await supabaseClient
      .from(tableName)
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) {
      console.error(`Error updating ${tableName}:`, error);
      return res.status(500).json({ error: `Failed to update ${tableName}` });
    }

    if (data.length === 0) {
      return res.status(404).json({ error: `${tableName} not found` });
    }

    res.json({ data: data[0] });
  } catch (err) {
    console.error(`Server error updating ${tableName}:`, err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Generic function to delete maintenance entity
async function deleteMaintenanceEntity(tableName, req, res) {
  try {
    const { id } = req.params;

    const { error } = await supabaseClient
      .from(tableName)
      .delete()
      .eq('id', id);

    if (error) {
      console.error(`Error deleting ${tableName}:`, error);
      return res.status(500).json({ error: `Failed to delete ${tableName}` });
    }

    res.status(204).send();
  } catch (err) {
    console.error(`Server error deleting ${tableName}:`, err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Assets functions
export async function getAssets(req, res) {
  await getMaintenanceEntities('maintenance_assets', req, res);
}

export async function getAssetById(req, res) {
  await getMaintenanceEntityById('maintenance_assets', req, res);
}

export async function createAsset(req, res) {
  await createMaintenanceEntity('maintenance_assets', req, res);
}

export async function updateAsset(req, res) {
  await updateMaintenanceEntity('maintenance_assets', req, res);
}

export async function deleteAsset(req, res) {
  await deleteMaintenanceEntity('maintenance_assets', req, res);
}

// Work Orders functions
export async function getWorkOrders(req, res) {
  await getMaintenanceEntities('maintenance_work_orders', req, res);
}

export async function getWorkOrderById(req, res) {
  await getMaintenanceEntityById('maintenance_work_orders', req, res);
}

export async function createWorkOrder(req, res) {
  await createMaintenanceEntity('maintenance_work_orders', req, res);
}

export async function updateWorkOrder(req, res) {
  await updateMaintenanceEntity('maintenance_work_orders', req, res);
}

export async function deleteWorkOrder(req, res) {
  await deleteMaintenanceEntity('maintenance_work_orders', req, res);
}

// Maintenance Schedules functions
export async function getMaintenanceSchedules(req, res) {
  await getMaintenanceEntities('maintenance_schedules', req, res);
}

export async function getMaintenanceScheduleById(req, res) {
  await getMaintenanceEntityById('maintenance_schedules', req, res);
}

export async function createMaintenanceSchedule(req, res) {
  await createMaintenanceEntity('maintenance_schedules', req, res);
}

export async function updateMaintenanceSchedule(req, res) {
  await updateMaintenanceEntity('maintenance_schedules', req, res);
}

export async function deleteMaintenanceSchedule(req, res) {
  await deleteMaintenanceEntity('maintenance_schedules', req, res);
}

// Maintenance History functions
export async function getMaintenanceHistory(req, res) {
  await getMaintenanceEntities('maintenance_history', req, res);
}

export async function getMaintenanceHistoryById(req, res) {
  await getMaintenanceEntityById('maintenance_history', req, res);
}

export async function createMaintenanceHistory(req, res) {
  await createMaintenanceEntity('maintenance_history', req, res);
}

export async function updateMaintenanceHistory(req, res) {
  await updateMaintenanceEntity('maintenance_history', req, res);
}

export async function deleteMaintenanceHistory(req, res) {
  await deleteMaintenanceEntity('maintenance_history', req, res);
}

// Dashboard statistics function
export async function getDashboardStats(req, res) {
  try {
    // Get asset counts by status
    const { data: assets, error: assetsError } = await supabaseClient
      .from('maintenance_assets')
      .select('status');

    if (assetsError) {
      console.error('Error fetching assets for dashboard:', assetsError);
      return res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
    }

    // Get work order counts by status
    const { data: workOrders, error: workOrdersError } = await supabaseClient
      .from('maintenance_work_orders')
      .select('status');

    if (workOrdersError) {
      console.error('Error fetching work orders for dashboard:', workOrdersError);
      return res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
    }

    // Get maintenance schedule counts by status
    const { data: schedules, error: schedulesError } = await supabaseClient
      .from('maintenance_schedules')
      .select('status');

    if (schedulesError) {
      console.error('Error fetching schedules for dashboard:', schedulesError);
      return res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
    }

    // Calculate statistics
    const stats = {
      totalAssets: assets.length,
      operational: assets.filter(a => a.status === 'Operational').length,
      maintenance: assets.filter(a => a.status === 'Under Maintenance').length,
      breakdown: assets.filter(a => a.status === 'Breakdown').length,
      pendingWorkOrders: workOrders.filter(wo => wo.status !== 'Completed' && wo.status !== 'Cancelled').length,
      overdueMaintenance: schedules.filter(ms => ms.status === 'Overdue').length
    };

    res.json({ data: stats });
  } catch (err) {
    console.error('Server error fetching dashboard statistics:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Search function for maintenance entities
export async function searchMaintenanceEntities(req, res) {
  try {
    const { query, type } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    let tableName = 'maintenance_assets';
    let searchColumns = 'name.ilike.%' + query + '%,type.ilike.%' + query + '%,manufacturer.ilike.%' + query + '%,location.ilike.%' + query + '%';
    
    if (type === 'work-orders') {
      tableName = 'maintenance_work_orders';
      searchColumns = 'title.ilike.%' + query + '%,asset_name.ilike.%' + query + '%,description.ilike.%' + query + '%,assigned_to_name.ilike.%' + query + '%';
    } else if (type === 'schedules') {
      tableName = 'maintenance_schedules';
      searchColumns = 'asset_name.ilike.%' + query + '%,maintenance_type.ilike.%' + query + '%,description.ilike.%' + query + '%,assigned_to_name.ilike.%' + query + '%';
    } else if (type === 'history') {
      tableName = 'maintenance_history';
      searchColumns = 'description.ilike.%' + query + '%,maintenance_type.ilike.%' + query + '%,performed_by_name.ilike.%' + query + '%';
    }

    const { data, error } = await supabaseClient
      .from(tableName)
      .select('*')
      .or(searchColumns)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error searching maintenance entities:', error);
      return res.status(500).json({ error: 'Failed to search maintenance entities' });
    }

    res.json({ data });
  } catch (err) {
    console.error('Server error searching maintenance entities:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
