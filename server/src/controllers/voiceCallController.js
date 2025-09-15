import { getSupabase } from '../utils/supabase-server-client.js';

class VoiceCallController {
  // Get all voice calls with filtering options
  static async getVoiceCalls(req, res) {
    try {
      const supabase = getSupabase();
      
      let query = supabase
        .from('procurement_voice_calls')
        .select('*')
        .order('created_at', { ascending: false });

      // Apply filters if provided
      const { 
        supplier_id, 
        user_id, 
        call_status, 
        call_purpose,
        search,
        start_date,
        end_date,
        page = 1,
        limit = 50
      } = req.query;
      
      if (supplier_id) {
        query = query.eq('supplier_id', supplier_id);
      }
      
      if (user_id) {
        query = query.eq('user_id', user_id);
      }
      
      if (call_status) {
        query = query.eq('call_status', call_status);
      }
      
      if (call_purpose) {
        query = query.eq('call_purpose', call_purpose);
      }
      
      if (start_date) {
        query = query.gte('created_at', start_date);
      }
      
      if (end_date) {
        query = query.lte('created_at', end_date);
      }
      
      if (search) {
        query = query.or(
          `supplier_name.ilike.%${search}%,contact_person.ilike.%${search}%,call_notes.ilike.%${search}%`
        );
      }

      // Apply pagination
      const offset = (page - 1) * limit;
      query = query.range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) throw error;

      res.json({
        success: true,
        data: data,
        count: count,
        page: parseInt(page),
        limit: parseInt(limit)
      });
    } catch (error) {
      console.error('Error fetching voice calls:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get a specific voice call by ID
  static async getVoiceCallById(req, res) {
    try {
      const { id } = req.params;
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('procurement_voice_calls')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (!data) {
        return res.status(404).json({
          success: false,
          error: 'Voice call not found'
        });
      }

      res.json({
        success: true,
        data: data
      });
    } catch (error) {
      console.error('Error fetching voice call:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Create a new voice call record
  static async createVoiceCall(req, res) {
    try {
      const {
        supplier_id,
        supplier_name,
        contact_person,
        phone,
        user_id,
        call_purpose,
        call_notes,
        call_status = 'pending',
        call_duration = 0,
        call_recording_url,
        documents = [],
        twilio_call_sid
      } = req.body;

      // Validation
      if (!supplier_id || !user_id || !call_purpose) {
        return res.status(400).json({
          success: false,
          error: 'supplier_id, user_id, and call_purpose are required'
        });
      }

      const supabase = getSupabase();

      const newVoiceCall = {
        supplier_id,
        supplier_name: supplier_name || '',
        contact_person: contact_person || '',
        phone: phone || '',
        user_id,
        call_purpose,
        call_notes: call_notes || '',
        call_status,
        call_duration,
        call_recording_url: call_recording_url || '',
        documents: Array.isArray(documents) ? documents : [],
        twilio_call_sid: twilio_call_sid || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('procurement_voice_calls')
        .insert(newVoiceCall)
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        data: data,
        message: 'Voice call record created successfully'
      });
    } catch (error) {
      console.error('Error creating voice call record:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Update an existing voice call record
  static async updateVoiceCall(req, res) {
    try {
      const { id } = req.params;
      const {
        supplier_id,
        supplier_name,
        contact_person,
        phone,
        user_id,
        call_purpose,
        call_notes,
        call_status,
        call_duration,
        call_recording_url,
        documents,
        twilio_call_sid
      } = req.body;

      const supabase = getSupabase();

      // Check if voice call exists
      const { data: existingCall, error: fetchError } = await supabase
        .from('procurement_voice_calls')
        .select('id')
        .eq('id', id)
        .single();

      if (fetchError || !existingCall) {
        return res.status(404).json({
          success: false,
          error: 'Voice call record not found'
        });
      }

      const updateData = {
        updated_at: new Date().toISOString()
      };

      // Only update fields that are provided
      if (supplier_id !== undefined) updateData.supplier_id = supplier_id;
      if (supplier_name !== undefined) updateData.supplier_name = supplier_name;
      if (contact_person !== undefined) updateData.contact_person = contact_person;
      if (phone !== undefined) updateData.phone = phone;
      if (user_id !== undefined) updateData.user_id = user_id;
      if (call_purpose !== undefined) updateData.call_purpose = call_purpose;
      if (call_notes !== undefined) updateData.call_notes = call_notes;
      if (call_status !== undefined) updateData.call_status = call_status;
      if (call_duration !== undefined) updateData.call_duration = call_duration;
      if (call_recording_url !== undefined) updateData.call_recording_url = call_recording_url;
      if (documents !== undefined) updateData.documents = Array.isArray(documents) ? documents : [];
      if (twilio_call_sid !== undefined) updateData.twilio_call_sid = twilio_call_sid;

      const { data, error } = await supabase
        .from('procurement_voice_calls')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.json({
        success: true,
        data: data,
        message: 'Voice call record updated successfully'
      });
    } catch (error) {
      console.error('Error updating voice call record:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Delete a voice call record
  static async deleteVoiceCall(req, res) {
    try {
      const { id } = req.params;
      const supabase = getSupabase();

      // Check if voice call exists
      const { data: existingCall, error: fetchError } = await supabase
        .from('procurement_voice_calls')
        .select('id')
        .eq('id', id)
        .single();

      if (fetchError || !existingCall) {
        return res.status(404).json({
          success: false,
          error: 'Voice call record not found'
        });
      }

      const { error } = await supabase
        .from('procurement_voice_calls')
        .delete()
        .eq('id', id);

      if (error) throw error;

      res.json({
        success: true,
        message: 'Voice call record deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting voice call record:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

export default VoiceCallController;
