// HSSE Supplier Evaluation Service - Supabase Integration
// This service handles CRUD operations for HSSE Supplier Evaluations

import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase credentials not found, using localStorage fallback');
}

const supabase = supabaseUrl ? createClient(supabaseUrl, supabaseKey) : null;

// Generate unique evaluation ID
const generateEvaluationId = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `HSSE-EV-${year}${month}${day}-${timestamp}-${random}`;
};

// Main service class
class HSSEEvaluationService {

  // Check if Supabase is available
  isSupabaseAvailable() {
    return !!supabase;
  }

  // Get all evaluations with pagination
  async getAllEvaluations(options = {}) {
    const { page = 1, limit = 10, status, supplierName } = options;

    if (!this.isSupabaseAvailable()) {
      console.log('Using localStorage fallback for getAllEvaluations');
      return this.getLocalEvaluations(options);
    }

    try {
      let query = supabase
        .from('hsse_supplier_evaluations')
        .select('*')
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('form_status', status);
      }

      if (supplierName) {
        query = query.ilike('supplier_name', `%${supplierName}%`);
      }

      const from = (page - 1) * limit;
      const to = from + limit - 1;

      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        success: true,
        data: data || [],
        total: count || 0,
        page,
        limit
      };

    } catch (error) {
      console.error('Supabase getAllEvaluations error:', error);
      return {
        success: false,
        error: error.message,
        data: [],
        fallback: await this.getLocalEvaluations(options)
      };
    }
  }

  // Get single evaluation by ID
  async getEvaluation(evaluationId) {
    if (!this.isSupabaseAvailable()) {
      console.log('Using localStorage fallback for getEvaluation');
      return this.getLocalEvaluation(evaluationId);
    }

    try {
      const { data, error } = await supabase
        .from('hsse_supplier_evaluations')
        .select('*')
        .eq('evaluation_id', evaluationId)
        .single();

      if (error) throw error;

      return {
        success: true,
        data: data
      };

    } catch (error) {
      console.error('Supabase getEvaluation error:', error);
      return {
        success: false,
        error: error.message,
        data: await this.getLocalEvaluation(evaluationId)
      };
    }
  }

  // Create new evaluation
  async createEvaluation(evaluationData) {
    const evaluationId = generateEvaluationId();
    const now = new Date().toISOString();

    // Map form data to database columns
    const dbData = {
      evaluation_id: evaluationId,
      supplier_name: evaluationData.supplierName,
      evaluation_date: evaluationData.evaluationDate,
      evaluator_name: evaluationData.evaluatorName,
      notes: evaluationData.notes,

      // Section 1
      q1_involvement_management: JSON.stringify({
        q1_1a: evaluationData.q1_1a,
        q1_1b: evaluationData.q1_1b,
        q1_1c: evaluationData.q1_1c
      }),

      q1_treatement_hazards: JSON.stringify({
        q1_2: evaluationData.q1_2
      }),

      q1_positive_culture_hse: JSON.stringify({
        q1_3: evaluationData.q1_3
      }),

      // Section 3 (Organization Structure - Sample mapping)
      q3_organizational_structure_hse: evaluationData.q3_organizational_structure_hse,
      q3_meetings_promote_hse: evaluationData.q3_meetings_promote_hse === 'yes',
      q3_evaluate_contractors_hse: evaluationData.q3_evaluate_contractors_hse,

      // Section 4 (Risk Management - Sample mapping)
      q4_hazard_identification: evaluationData.q4_hazard_identification,
      q4_safety_risks_types: evaluationData.q4_safety_risks_types,
      q4_control_safety_risks: evaluationData.q4_control_safety_risks,

      // Section 6 (Performance Monitoring - Sample mapping)
      q6_safety_performance: evaluationData.q6_safety_performance,
      q6_near_miss_reporting: evaluationData.q6_near_miss_reporting,

      // Approval Section
      prepared_by: evaluationData.preparedBy,
      prepared_date: evaluationData.preparedDate,

      // Metadata
      form_status: 'submitted',
      created_by: null, // Would come from auth context
      submission_date: now,
      last_modified: now
    };

    if (!this.isSupabaseAvailable()) {
      console.log('Using localStorage fallback for createEvaluation');
      return this.createLocalEvaluation(evaluationId, dbData);
    }

    try {
      const { data, error } = await supabase
        .from('hsse_supplier_evaluations')
        .insert([dbData])
        .select();

      if (error) throw error;

      return {
        success: true,
        data: data[0],
        evaluationId: evaluationId
      };

    } catch (error) {
      console.error('Supabase createEvaluation error:', error);
      // Fallback to localStorage
      await this.createLocalEvaluation(evaluationId, dbData);
      return {
        success: false,
        error: error.message,
        fallback: true,
        evaluationId: evaluationId
      };
    }
  }

  // Update evaluation
  async updateEvaluation(evaluationId, evaluationData) {
    const now = new Date().toISOString();

    // Map form data to database columns (simplified - would need complete mapping)
    const dbData = {
      supplier_name: evaluationData.supplierName,
      evaluation_date: evaluationData.evaluationDate,
      evaluator_name: evaluationData.evaluatorName,
      notes: evaluationData.notes,
      form_status: evaluationData.form_status || 'draft',
      updated_at: now,
      last_modified: now
    };

    if (!this.isSupabaseAvailable()) {
      console.log('Using localStorage fallback for updateEvaluation');
      return this.updateLocalEvaluation(evaluationId, dbData);
    }

    try {
      const { data, error } = await supabase
        .from('hsse_supplier_evaluations')
        .update(dbData)
        .eq('evaluation_id', evaluationId)
        .select();

      if (error) throw error;

      return {
        success: true,
        data: data[0]
      };

    } catch (error) {
      console.error('Supabase updateEvaluation error:', error);
      return {
        success: false,
        error: error.message,
        fallback: await this.updateLocalEvaluation(evaluationId, dbData)
      };
    }
  }

  // Delete evaluation
  async deleteEvaluation(evaluationId) {
    if (!this.isSupabaseAvailable()) {
      console.log('Using localStorage fallback for deleteEvaluation');
      return this.deleteLocalEvaluation(evaluationId);
    }

    try {
      const { error } = await supabase
        .from('hsse_supplier_evaluations')
        .delete()
        .eq('evaluation_id', evaluationId);

      if (error) throw error;

      return {
        success: true
      };

    } catch (error) {
      console.error('Supabase deleteEvaluation error:', error);
      return {
        success: false,
        error: error.message,
        fallback: await this.deleteLocalEvaluation(evaluationId)
      };
    }
  }

  // Local storage fallback methods (for development/offline)
  async getLocalEvaluations(options = {}) {
    const evaluations = JSON.parse(localStorage.getItem('hsse_evaluations') || '[]');
    return {
      success: true,
      data: evaluations,
      total: evaluations.length
    };
  }

  async getLocalEvaluation(evaluationId) {
    const evaluations = JSON.parse(localStorage.getItem('hsse_evaluations') || '[]');
    const evaluation = evaluations.find(e => e.evaluation_id === evaluationId) || null;
    return {
      success: true,
      data: evaluation
    };
  }

  async createLocalEvaluation(evaluationId, dbData) {
    const evaluations = JSON.parse(localStorage.getItem('hsse_evaluations') || '[]');
    evaluations.push(dbData);
    localStorage.setItem('hsse_evaluations', JSON.stringify(evaluations));
    return {
      success: true,
      data: dbData,
      evaluationId
    };
  }

  async updateLocalEvaluation(evaluationId, dbData) {
    const evaluations = JSON.parse(localStorage.getItem('hsse_evaluations') || '[]');
    const index = evaluations.findIndex(e => e.evaluation_id === evaluationId);
    if (index !== -1) {
      evaluations[index] = { ...evaluations[index], ...dbData };
      localStorage.setItem('hsse_evaluations', JSON.stringify(evaluations));
      return {
        success: true,
        data: evaluations[index]
      };
    }
    return {
      success: false,
      error: 'Evaluation not found'
    };
  }

  async deleteLocalEvaluation(evaluationId) {
    const evaluations = JSON.parse(localStorage.getItem('hsse_evaluations') || '[]');
    const filtered = evaluations.filter(e => e.evaluation_id !== evaluationId);
    localStorage.setItem('hsse_evaluations', JSON.stringify(filtered));
    return {
      success: true
    };
  }

  // Get evaluation statistics
  async getStatistics() {
    if (!this.isSupabaseAvailable()) {
      return this.getLocalStatistics();
    }

    try {
      const { data, error } = await supabase
        .from('hsse_supplier_evaluations')
        .select('form_status, supplier_name, evaluation_date')
        .order('evaluation_date', { ascending: false })
        .limit(1000);

      if (error) throw error;

      const stats = {
        total: data.length,
        byStatus: {
          draft: data.filter(e => e.form_status === 'draft').length,
          submitted: data.filter(e => e.form_status === 'submitted').length,
          reviewed: data.filter(e => e.form_status === 'reviewed').length,
          approved: data.filter(e => e.form_status === 'approved').length,
          rejected: data.filter(e => e.form_status === 'rejected').length,
        },
        recent: data.slice(0, 5)
      };

      return {
        success: true,
        data: stats
      };

    } catch (error) {
      console.error('Supabase getStatistics error:', error);
      return {
        success: false,
        error: error.message,
        data: await this.getLocalStatistics()
      };
    }
  }

  async getLocalStatistics() {
    const evaluations = JSON.parse(localStorage.getItem('hsse_evaluations') || '[]');
    const stats = {
      total: evaluations.length,
      byStatus: {
        draft: evaluations.filter(e => e.form_status === 'draft').length,
        submitted: evaluations.filter(e => e.form_status === 'submitted').length,
        reviewed: evaluations.filter(e => e.form_status === 'reviewed').length,
        approved: evaluations.filter(e => e.form_status === 'approved').length,
        rejected: evaluations.filter(e => e.form_status === 'rejected').length,
      },
      recent: evaluations.slice(0, 5)
    };

    return {
      success: true,
      data: stats
    };
  }
}

// Export singleton instance
const hsseEvaluationService = new HSSEEvaluationService();
export default hsseEvaluationService;
