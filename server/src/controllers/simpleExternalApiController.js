import { getSupabase } from '../utils/supabase-server-client.js';

// Get Supabase client instance
const supabase = getSupabase();

class SimpleExternalApiController {
  // GET /api/external-apis - Get all external API configurations
  static async getAll(req, res) {
    try {
      const { data, error } = await supabase
        .from('external_api_configurations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return res.status(500).json({
          success: false,
          error: 'Database error',
          details: error.message
        });
      }

      res.json({
        success: true,
        data: data || []
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Server error',
        details: error.message
      });
    }
  }

  // POST /api/external-apis - Create a new external API configuration
  static async create(req, res) {
    try {
      const { api_name, api_type, endpoint_url, api_key } = req.body;
      
      // Validate required fields
      if (!api_name || !api_type || !endpoint_url || !api_key) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: api_name, api_type, endpoint_url, and api_key are required'
        });
      }

      // Insert new configuration
      const { data, error } = await supabase
        .from('external_api_configurations')
        .insert([{
          api_name,
          api_type,
          endpoint_url,
          api_key,
          organization_id: 'default-org',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        return res.status(500).json({
          success: false,
          error: 'Failed to create configuration',
          details: error.message
        });
      }

      res.status(201).json({
        success: true,
        data,
        message: 'Configuration created successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Server error',
        details: error.message
      });
    }
  }

  // PUT /api/external-apis/:id - Update an existing configuration
  static async update(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // Add updated_at timestamp
      updates.updated_at = new Date().toISOString();

      const { data, error } = await supabase
        .from('external_api_configurations')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({
          success: false,
          error: 'Failed to update configuration',
          details: error.message
        });
      }

      res.json({
        success: true,
        data,
        message: 'Configuration updated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Server error',
        details: error.message
      });
    }
  }

  // DELETE /api/external-apis/:id - Delete a configuration
  static async delete(req, res) {
    try {
      const { id } = req.params;

      const { error } = await supabase
        .from('external_api_configurations')
        .delete()
        .eq('id', id);

      if (error) {
        return res.status(500).json({
          success: false,
          error: 'Failed to delete configuration',
          details: error.message
        });
      }

      res.json({
        success: true,
        message: 'Configuration deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Server error',
        details: error.message
      });
    }
  }
}

export default SimpleExternalApiController;
