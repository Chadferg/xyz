import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { getCustomerConfig } from '../../app.js';

const router = express.Router();

// Helper to get Supabase client
const getSupabase = (req) => {
    const config = getCustomerConfig(req.customerId, req);
    if (!config.url || !config.anonKey) {
        throw new Error('Supabase configuration missing.');
    }
    return createClient(config.url, config.anonKey);
};

// POST /api/organizations
router.post('/organizations', async (req, res) => {
    const { organization_name, sector_id, is_active = true, is_template = false } = req.body;
    let client;
    try {
        client = getSupabase(req);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    if (!organization_name || !sector_id) {
        return res.status(400).json({ error: 'Organization name and sector ID are required.' });
    }

    try {
        const { data, error } = await client
            .from('organizations')
            .insert([{ organization_name, sector_id, is_active, is_template }])
            .select()
            .single();

        if (error) {
            if (error.code === '23505') { // Unique violation
                return res.status(409).json({ error: `Organization with name '${organization_name}' already exists.` });
            }
            return res.status(500).json({ error: `Failed to create organization: ${error.message}` });
        }

        res.status(201).json({ message: 'Organization created successfully', organization: data });
    } catch (error) {
        console.error('Error creating organization:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /api/organizations
router.get('/organizations', async (req, res) => {
    let client;
    try {
        client = getSupabase(req);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    try {
        const { data, error } = await client
            .from('organizations')
            .select('*');

        if (error) {
            return res.status(500).json({ error: `Failed to fetch organizations: ${error.message}` });
        }

        res.status(200).json({ organizations: data });
    } catch (error) {
        console.error('Error fetching organizations:', error);
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/organizations/:id
router.put('/organizations/:id', async (req, res) => {
    const { id } = req.params;
    const { organization_name, sector_id, is_active, is_template } = req.body;
    let client;
    try {
        client = getSupabase(req);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    try {
        const { data, error } = await client
            .from('organizations')
            .update({ organization_name, sector_id, is_active, is_template })
            .eq('organization_id', id)
            .select()
            .single();

        if (error) {
            if (error.code === '23505') { // Unique violation
                return res.status(409).json({ error: `Organization with name '${organization_name}' already exists.` });
            }
            return res.status(500).json({ error: `Failed to update organization: ${error.message}` });
        }

        if (!data) {
            return res.status(404).json({ error: 'Organization not found.' });
        }

        res.status(200).json({ message: 'Organization updated successfully', organization: data });
    } catch (error) {
        console.error('Error updating organization:', error);
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/organizations/:id
router.delete('/organizations/:id', async (req, res) => {
    const { id } = req.params;
    let client;
    try {
        client = getSupabase(req);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }

    try {
        const { error } = await client
            .from('organizations')
            .delete()
            .eq('organization_id', id);

        if (error) {
            return res.status(500).json({ error: `Failed to delete organization: ${error.message}` });
        }

        res.status(204).send(); // No content
    } catch (error) {
        console.error('Error deleting organization:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
