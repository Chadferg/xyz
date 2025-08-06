import { getSupabase } from '@common/js/auth/00175-supabase-client.js'; // Import the function to get the client

const TABLE_NAME = 'modal_configurations';

/**
 * Fetches all modal configurations from the database.
 * @returns {Promise<Array>} A promise that resolves to an array of modal configuration objects.
 * @throws {Error} Throws an error if the fetch fails.
 */
export const fetchModalConfigurations = async () => {
  console.log(`[modalConfigService] Fetching all modal configurations...`);
  const supabase = await getSupabase(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('display_name', { ascending: true }); // Optional: order by name

  if (error) {
    console.error('[modalConfigService] Error fetching modal configurations:', error);
    throw new Error(`Failed to fetch modal configurations: ${error.message}`);
  }

  // --- Detailed Debug Logging ---
  console.log(`[modalConfigService] Raw fetch result:`, { data, error });
  if (data) {
    console.log(`[modalConfigService] Number of rows fetched: ${data.length}`);
    if (data.length > 0) {
      console.log(`[modalConfigService] First fetched row sample:`, data[0]);
    }
  } else {
    console.log(`[modalConfigService] Data object is null or undefined.`);
  }
  // --- End Debug Logging ---

  console.log(`[modalConfigService] Returning ${data?.length || 0} configurations.`);
  return data || [];
};

/**
 * Fetches a single modal configuration by its unique key.
 * @param {string} modalKey - The unique key of the modal (e.g., "RiskAssessmentModal").
 * @returns {Promise<Object|null>} A promise that resolves to the modal configuration object or null if not found.
 * @throws {Error} Throws an error if the fetch fails.
 */
export const fetchModalConfiguration = async (modalKey) => {
  console.log(`[modalConfigService] Fetching modal configuration for key: ${modalKey}`);
  if (!modalKey) {
      console.error('[modalConfigService] fetchModalConfiguration requires a modalKey.');
      throw new Error('modalKey is required to fetch a configuration.');
  }
  const supabase = await getSupabase(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('modal_key', modalKey)
    .maybeSingle(); // Returns single object or null

  if (error) {
    console.error(`[modalConfigService] Error fetching modal configuration ${modalKey}:`, error);
    throw new Error(`Failed to fetch modal configuration ${modalKey}: ${error.message}`);
  }

  console.log(`[modalConfigService] Fetched configuration for ${modalKey}:`, data);
  return data;
};

/**
 * Adds a new modal configuration to the database.
 * @param {Object} configData - The modal configuration data to insert. Must include required fields like modal_key, display_name, component_path.
 * @returns {Promise<Object>} A promise that resolves to the newly created modal configuration object.
 * @throws {Error} Throws an error if the insert fails.
 */
export const addModalConfiguration = async (configData) => {
  console.log('[modalConfigService] Adding new modal configuration:', configData);
  if (!configData || !configData.modal_key || !configData.display_name || !configData.component_path) {
      console.error('[modalConfigService] Missing required fields for adding modal configuration:', configData);
      throw new Error('Missing required fields (modal_key, display_name, component_path) to add configuration.');
  }
  const supabase = await getSupabase(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");

  // Ensure updated_at is set (Supabase might handle created_at automatically)
  const dataToInsert = { ...configData, updated_at: new Date().toISOString() };

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([dataToInsert])
    .select()
    .single(); // Return the newly inserted row

  if (error) {
    console.error('[modalConfigService] Error adding modal configuration:', error);
    throw new Error(`Failed to add modal configuration: ${error.message}`);
  }

  console.log('[modalConfigService] Successfully added modal configuration:', data);
  return data;
};

/**
 * Updates an existing modal configuration in the database.
 * @param {string} modalKey - The unique key of the modal to update.
 * @param {Object} updateData - An object containing the fields to update.
 * @returns {Promise<Object>} A promise that resolves to the updated modal configuration object.
 * @throws {Error} Throws an error if the update fails or the modal is not found.
 */
export const updateModalConfiguration = async (modalKey, updateData) => {
  console.log(`[modalConfigService] Updating modal configuration for key ${modalKey}:`, updateData);
  if (!modalKey || !updateData || Object.keys(updateData).length === 0) {
      console.error('[modalConfigService] Missing modalKey or updateData for updating configuration.');
      throw new Error('modalKey and updateData are required to update configuration.');
  }
  const supabase = await getSupabase(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");

  // Ensure updated_at is set
  const dataToUpdate = { ...updateData, updated_at: new Date().toISOString() };

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(dataToUpdate)
    .eq('modal_key', modalKey)
    .select()
    .single(); // Return the updated row

  if (error) {
    console.error(`[modalConfigService] Error updating modal configuration ${modalKey}:`, error);
    throw new Error(`Failed to update modal configuration ${modalKey}: ${error.message}`);
  }
  if (!data) {
      throw new Error(`Modal configuration with key ${modalKey} not found for update.`);
  }

  console.log(`[modalConfigService] Successfully updated modal configuration ${modalKey}:`, data);
  return data;
};

/**
 * Deletes a modal configuration from the database.
 * @param {string} modalKey - The unique key of the modal to delete.
 * @returns {Promise<Object>} A promise that resolves to the deleted modal configuration object (or potentially just confirms deletion).
 * @throws {Error} Throws an error if the delete fails.
 */
export const deleteModalConfiguration = async (modalKey) => {
  console.log(`[modalConfigService] Deleting modal configuration for key: ${modalKey}`);
  if (!modalKey) {
      console.error('[modalConfigService] deleteModalConfiguration requires a modalKey.');
      throw new Error('modalKey is required to delete a configuration.');
  }
  const supabase = await getSupabase(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");

  // Supabase delete doesn't typically return the deleted row by default in V2
  // We might select it first if needed, or just perform the delete.
  const { error, count } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('modal_key', modalKey);

  if (error) {
    console.error(`[modalConfigService] Error deleting modal configuration ${modalKey}:`, error);
    throw new Error(`Failed to delete modal configuration ${modalKey}: ${error.message}`);
  }
  if (count === 0) {
      console.warn(`[modalConfigService] No modal configuration found with key ${modalKey} to delete.`);
      // Depending on requirements, you might throw an error here or just return null/undefined
  }

  console.log(`[modalConfigService] Successfully deleted modal configuration (or no match found) for key: ${modalKey}`);
  // Return confirmation or potentially the count
  return { success: true, deletedCount: count };
};
