import { getSupabase } from '../utils/supabase-server-client.js';

class PromptsController {
  // Get all prompts with filtering options
  static async getPrompts(req, res) {
    try {
      const supabase = getSupabase();
      
      let query = supabase
        .from('prompts')
        .select('*')
        .order('created_at', { ascending: false });

      // Apply filters if provided
      const { organization_id, sector_id, type, category } = req.query;
      
      if (organization_id) {
        query = query.eq('organization_id', organization_id);
      }
      
      if (sector_id) {
        query = query.eq('sector_id', sector_id);
      }
      
      if (type) {
        query = query.eq('type', type);
      }
      
      if (category) {
        query = query.eq('category', category);
      }

      const { data, error } = await query;

      if (error) throw error;

      res.json({
        success: true,
        data: data,
        count: data.length
      });
    } catch (error) {
      console.error('Error fetching prompts:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get a specific prompt by ID
  static async getPromptById(req, res) {
    try {
      const { id } = req.params;
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (!data) {
        return res.status(404).json({
          success: false,
          error: 'Prompt not found'
        });
      }

      res.json({
        success: true,
        data: data
      });
    } catch (error) {
      console.error('Error fetching prompt:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get a specific prompt by key (used by PromptsService)
  static async getPromptByKey(req, res) {
    try {
      const { key } = req.params;
      const supabase = getSupabase();

      console.log('🔍 [PromptsController] Looking for prompt with key:', key);

      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .eq('key', key)
        .single();

      if (error) {
        console.error('Database error fetching prompt by key:', error);
        throw error;
      }

      if (!data) {
        console.warn('⚠️ [PromptsController] No prompt found with key:', key);
        return res.status(404).json({
          success: false,
          error: `Prompt not found with key: ${key}`
        });
      }

      console.log('✅ [PromptsController] Found prompt:', data.name, '(ID:', data.id, ')');

      res.json({
        success: true,
        data: data
      });
    } catch (error) {
      console.error('Error fetching prompt by key:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Create a new prompt
  static async createPrompt(req, res) {
    try {
      const {
        name,
        content,
        organization_id,
        sector_id,
        type,
        category,
        description,
        tags,
        is_active = true,
        metadata = {}
      } = req.body;

      // Validation
      if (!name || !content) {
        return res.status(400).json({
          success: false,
          error: 'Name and content are required'
        });
      }

      const supabase = getSupabase();

      const newPrompt = {
        name: name.trim(),
        content: content.trim(),
        organization_id,
        sector_id,
        type: type || 'general',
        category: category || 'default',
        description: description || '',
        tags: tags || [],
        is_active,
        metadata,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('prompts')
        .insert(newPrompt)
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        data: data,
        message: 'Prompt created successfully'
      });
    } catch (error) {
      console.error('Error creating prompt:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Update an existing prompt
  static async updatePrompt(req, res) {
    try {
      const { id } = req.params;
      const {
        name,
        content,
        organization_id,
        sector_id,
        type,
        category,
        description,
        tags,
        is_active,
        metadata
      } = req.body;

      const supabase = getSupabase();

      // Check if prompt exists
      const { data: existingPrompt, error: fetchError } = await supabase
        .from('prompts')
        .select('id')
        .eq('id', id)
        .single();

      if (fetchError || !existingPrompt) {
        return res.status(404).json({
          success: false,
          error: 'Prompt not found'
        });
      }

      const updateData = {
        updated_at: new Date().toISOString()
      };

      // Only update fields that are provided
      if (name !== undefined) updateData.name = name.trim();
      if (content !== undefined) updateData.content = content.trim();
      if (organization_id !== undefined) updateData.organization_id = organization_id;
      if (sector_id !== undefined) updateData.sector_id = sector_id;
      if (type !== undefined) updateData.type = type;
      if (category !== undefined) updateData.category = category;
      if (description !== undefined) updateData.description = description;
      if (tags !== undefined) updateData.tags = tags;
      if (is_active !== undefined) updateData.is_active = is_active;
      if (metadata !== undefined) updateData.metadata = metadata;

      const { data, error } = await supabase
        .from('prompts')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.json({
        success: true,
        data: data,
        message: 'Prompt updated successfully'
      });
    } catch (error) {
      console.error('Error updating prompt:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Delete a prompt
  static async deletePrompt(req, res) {
    try {
      const { id } = req.params;
      const supabase = getSupabase();

      // Check if prompt exists
      const { data: existingPrompt, error: fetchError } = await supabase
        .from('prompts')
        .select('id')
        .eq('id', id)
        .single();

      if (fetchError || !existingPrompt) {
        return res.status(404).json({
          success: false,
          error: 'Prompt not found'
        });
      }

      const { error } = await supabase
        .from('prompts')
        .delete()
        .eq('id', id);

      if (error) throw error;

      res.json({
        success: true,
        message: 'Prompt deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting prompt:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Search prompts
  static async searchPrompts(req, res) {
    try {
      const { query, limit = 50 } = req.query;
      const supabase = getSupabase();

      if (!query) {
        return res.status(400).json({
          success: false,
          error: 'Search query is required'
        });
      }

      let dbQuery = supabase
        .from('prompts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      // Search in name, content, description, and tags
      const searchTerms = query.toLowerCase().split(' ');
      
      for (const term of searchTerms) {
        dbQuery = dbQuery.or(
          `name.ilike.%${term}%,content.ilike.%${term}%,description.ilike.%${term}%,tags.cs.{${term}}`
        );
      }

      const { data, error } = await dbQuery;

      if (error) throw error;

      res.json({
        success: true,
        data: data,
        count: data.length
      });
    } catch (error) {
      console.error('Error searching prompts:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

export default PromptsController;
