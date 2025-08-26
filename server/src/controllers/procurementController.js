import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import supabase from '../utils/supabase-client.js';

dotenv.config();

// Get Supabase client
const supabaseClient = supabase;

// Generic function to get procurement entities with proper error handling
async function getProcurementEntities(tableName, req, res) {
  try {
    const { data, error } = await supabaseClient
      .from(tableName)
      .select('*')
      .order('name');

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

// Generic function to get active procurement entities
async function getActiveProcurementEntities(tableName, req, res) {
  try {
    const { data, error } = await supabaseClient
      .from(tableName)
      .select('*')
      .eq('approval_status', 'approved')
      .order('name');

    if (error) {
      console.error(`Error fetching active ${tableName}:`, error);
      return res.status(500).json({ error: `Failed to fetch active ${tableName}` });
    }

    res.json({ data });
  } catch (err) {
    console.error(`Server error fetching active ${tableName}:`, err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Generic function to get procurement entity by ID
async function getProcurementEntityById(tableName, req, res) {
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

// Generic function to create procurement entity
async function createProcurementEntity(tableName, req, res) {
  try {
    const entityData = req.body;
    
    // Set default values for new entities
    const defaultData = {
      approval_status: 'pending',
      registration_date: new Date().toISOString().split('T')[0],
      last_activity: new Date().toISOString(),
      compliance_status: 'pending_review',
      scraped_at: new Date().toISOString(),
      ...entityData
    };

    const { data, error } = await supabaseClient
      .from(tableName)
      .insert([defaultData])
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

// Generic function to update procurement entity
async function updateProcurementEntity(tableName, req, res) {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Update last_activity timestamp
    updateData.last_activity = new Date().toISOString();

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

// Generic function to delete procurement entity
async function deleteProcurementEntity(tableName, req, res) {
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

// Specific functions for suppliers
export async function getSuppliers(req, res) {
  await getProcurementEntities('suppliers', req, res);
}

export async function getActiveSuppliers(req, res) {
  await getActiveProcurementEntities('suppliers', req, res);
}

export async function getSupplierById(req, res) {
  await getProcurementEntityById('suppliers', req, res);
}

export async function createSupplier(req, res) {
  await createProcurementEntity('suppliers', req, res);
}

export async function updateSupplier(req, res) {
  await updateProcurementEntity('suppliers', req, res);
}

export async function deleteSupplier(req, res) {
  await deleteProcurementEntity('suppliers', req, res);
}

// Specific functions for contractors
export async function getContractors(req, res) {
  await getProcurementEntities('contractors', req, res);
}

export async function getActiveContractors(req, res) {
  await getActiveProcurementEntities('contractors', req, res);
}

export async function getContractorById(req, res) {
  await getProcurementEntityById('contractors', req, res);
}

export async function createContractor(req, res) {
  await createProcurementEntity('contractors', req, res);
}

export async function updateContractor(req, res) {
  await updateProcurementEntity('contractors', req, res);
}

export async function deleteContractor(req, res) {
  await deleteProcurementEntity('contractors', req, res);
}

// Specific functions for consultants
export async function getConsultants(req, res) {
  await getProcurementEntities('consultants', req, res);
}

export async function getActiveConsultants(req, res) {
  await getActiveProcurementEntities('consultants', req, res);
}

export async function getConsultantById(req, res) {
  await getProcurementEntityById('consultants', req, res);
}

export async function createConsultant(req, res) {
  await createProcurementEntity('consultants', req, res);
}

export async function updateConsultant(req, res) {
  await updateProcurementEntity('consultants', req, res);
}

export async function deleteConsultant(req, res) {
  await deleteProcurementEntity('consultants', req, res);
}

// Search function for procurement entities
export async function searchProcurementEntities(req, res) {
  try {
    const { query, type } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    let tableName = 'suppliers';
    if (type === 'contractors') {
      tableName = 'contractors';
    } else if (type === 'consultants') {
      tableName = 'consultants';
    }

    const { data, error } = await supabaseClient
      .from(tableName)
      .select('*')
      .or(`name.ilike.%${query}%,website.ilike.%${query}%,goods_services.ilike.%${query}%`)
      .order('name');

    if (error) {
      console.error('Error searching procurement entities:', error);
      return res.status(500).json({ error: 'Failed to search procurement entities' });
    }

    res.json({ data });
  } catch (err) {
    console.error('Server error searching procurement entities:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
