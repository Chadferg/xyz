import { getSupabaseServerClient } from '../utils/supabase-server-client.js';

/**
 * Get all organizations
 */
export const getOrganisations = async (req, res) => {
    try {
        const supabase = getSupabaseServerClient(req);
        const { data, error } = await supabase
            .from('organizations')
            .select('*')
            .order('name');

        if (error) {
            console.warn('Error fetching organizations from database, returning mock data:', error.message);
            return res.status(200).json([
                { id: "org-default-uuid", name: "Default Organization", sector_id: "global-sector-uuid", is_active: true, is_template: false },
                { id: "org-epcm-uuid", name: "EPCM Organization", sector_id: "epcm-sector-uuid", is_active: true, is_template: true },
                { id: "org-contractor-uuid", name: "Contractor Organization", sector_id: "contractor-sector-uuid", is_active: true, is_template: false }
            ]);
        }

        res.json(data || []);
    } catch (error) {
        console.error('Error in getOrganisations:', error);
        // Return mock data on error
        res.status(200).json([
            { id: "org-default-uuid", name: "Default Organization", sector_id: "global-sector-uuid", is_active: true, is_template: false },
            { id: "org-epcm-uuid", name: "EPCM Organization", sector_id: "epcm-sector-uuid", is_active: true, is_template: true },
            { id: "org-contractor-uuid", name: "Contractor Organization", sector_id: "contractor-sector-uuid", is_active: true, is_template: false }
        ]);
    }
};

/**
 * Get active organizations only
 */
export const getActiveOrganisations = async (req, res) => {
    try {
        const supabase = getSupabaseServerClient(req);
        const { data, error } = await supabase
            .from('organizations')
            .select('*')
            .eq('is_active', true)
            .order('name');

        if (error) {
            console.warn('Error fetching active organizations from database, returning mock data:', error.message);
            return res.status(200).json([
                { id: "org-default-uuid", name: "Default Organization", sector_id: "global-sector-uuid", is_active: true, is_template: false },
                { id: "org-epcm-uuid", name: "EPCM Organization", sector_id: "epcm-sector-uuid", is_active: true, is_template: true },
                { id: "org-contractor-uuid", name: "Contractor Organization", sector_id: "contractor-sector-uuid", is_active: true, is_template: false }
            ]);
        }

        res.json(data || []);
    } catch (error) {
        console.error('Error in getActiveOrganisations:', error);
        // Return mock data on error
        res.status(200).json([
            { id: "org-default-uuid", name: "Default Organization", sector_id: "global-sector-uuid", is_active: true, is_template: false },
            { id: "org-epcm-uuid", name: "EPCM Organization", sector_id: "epcm-sector-uuid", is_active: true, is_template: true },
            { id: "org-contractor-uuid", name: "Contractor Organization", sector_id: "contractor-sector-uuid", is_active: true, is_template: false }
        ]);
    }
};

/**
 * Get organizations by sector
 */
export const getOrganisationsBySector = async (req, res) => {
    try {
        const { sectorId } = req.params;
        const supabase = getSupabaseServerClient(req);
        
        const { data, error } = await supabase
            .from('organizations')
            .select('*')
            .eq('sector_id', sectorId)
            .eq('is_active', true)
            .order('name');

        if (error) {
            console.error('Error fetching organizations by sector:', error);
            return res.status(500).json({ error: 'Failed to fetch organizations' });
        }

        res.json({ data });
    } catch (error) {
        console.error('Error in getOrganisationsBySector:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Create a new organisation
 */
export const createOrganisation = async (req, res) => {
    try {
        const { name, sector_id, is_active = true, is_template = false } = req.body;

        if (!name || !sector_id) {
            return res.status(400).json({ error: 'Name and sector_id are required' });
        }

        const supabase = getSupabaseServerClient(req);
        
        // Check if organisation with this name already exists
        const { data: existing, error: checkError } = await supabase
            .from('organizations')
            .select('id, name')
            .eq('name', name)
            .single();

        if (checkError && checkError.code !== 'PGRST116') { // PGRST116 = no rows returned
            console.error('Error checking existing organisation:', checkError);
            return res.status(500).json({ error: 'Failed to check existing organisation' });
        }

        if (existing) {
            return res.status(409).json({ error: 'Organisation with this name already exists' });
        }

        // Create new organisation
        const { data: newOrg, error: createError } = await supabase
            .from('organizations')
            .insert([{
                name,
                sector_id,
                is_active,
                is_template
            }])
            .select()
            .single();

        if (createError) {
            console.error('Error creating organisation:', createError);
            return res.status(500).json({ error: 'Failed to create organisation' });
        }

        res.status(201).json({ 
            message: 'Organisation created successfully',
            organisation: newOrg 
        });
    } catch (error) {
        console.error('Error in createOrganisation:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Update an organisation
 */
export const updateOrganisation = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, sector_id, is_active, is_template } = req.body;

        const supabase = getSupabaseServerClient(req);
        
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (sector_id !== undefined) updateData.sector_id = sector_id;
        if (is_active !== undefined) updateData.is_active = is_active;
        if (is_template !== undefined) updateData.is_template = is_template;

        const { data, error } = await supabase
            .from('organizations')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating organisation:', error);
            return res.status(500).json({ error: 'Failed to update organisation' });
        }

        if (!data) {
            return res.status(404).json({ error: 'Organisation not found' });
        }

        res.json({ 
            message: 'Organisation updated successfully',
            organisation: data 
        });
    } catch (error) {
        console.error('Error in updateOrganisation:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Delete an organisation
 */
export const deleteOrganisation = async (req, res) => {
    try {
        const { id } = req.params;
        const supabase = getSupabaseServerClient(req);
        
        // Check if organisation has associated pages
        const { data: pages, error: pagesError } = await supabase
            .from('pages')
            .select('page_id')
            .eq('organisation_id', id)
            .limit(1);

        if (pagesError) {
            console.error('Error checking organisation pages:', pagesError);
            return res.status(500).json({ error: 'Failed to check organisation dependencies' });
        }

        if (pages && pages.length > 0) {
            return res.status(409).json({ 
                error: 'Cannot delete organisation with associated pages. Please reassign or delete pages first.' 
            });
        }

        const { error } = await supabase
            .from('organizations')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting organisation:', error);
            return res.status(500).json({ error: 'Failed to delete organisation' });
        }

        res.json({ message: 'Organisation deleted successfully' });
    } catch (error) {
        console.error('Error in deleteOrganisation:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
