import { getSupabaseClient } from '../../utils/supabaseClient.js';
const supabase = getSupabaseClient();

class VectorConfigService {
  constructor() {
    this.table = 'vector_configs';
  }

  async getDefaultConfig(documentType) {
    const { data, error } = await supabase
      .from(this.table)
      .select('*')
      .eq('is_default', true)
      .eq('document_type', documentType)
      .single();

    return error ? null : data;
  }

  async saveConfig(config) {
    const { data, error } = await supabase
      .from(this.table)
      .upsert(config)
      .select();

    if (error) throw error;
    return data;
  }

  async listConfigs(documentType) {
    const { data, error } = await supabase
      .from(this.table)
      .select('*')
      .eq('document_type', documentType);

    return error ? [] : data;
  }

  async setAsDefault(configId, documentType) {
    // Clear existing default
    await supabase
      .from(this.table)
      .update({ is_default: false })
      .eq('document_type', documentType)
      .eq('is_default', true);

    // Set new default
    const { data } = await supabase
      .from(this.table)
      .update({ is_default: true })
      .eq('id', configId)
      .select();

    return data;
  }
}

export default new VectorConfigService();
