import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

class ActiveEntitiesService {
  constructor() {
    this.supabaseClient = null;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      this.supabaseClient = await supabaseClientModule.getSupabase();
      this.initialized = true;
    } catch (error) {
      console.error('[ActiveEntitiesService] Failed to initialize:', error);
      throw error;
    }
  }

  /**
   * Load active entities from both localStorage and database
   * Returns the most recent data available
   */
  async loadActiveEntities() {
    try {
      await this.initialize();

      // First, try to load from localStorage (fastest)
      const localStorageData = this.loadFromLocalStorage();
      
      // Then try to load from database (most authoritative)
      const databaseData = await this.loadFromDatabase();
      
      // Merge the data, preferring database data when available
      const mergedData = {
        company_id: databaseData?.company_id || localStorageData?.company || null,
        organisation_id: databaseData?.organisation_id || localStorageData?.organisation || null,
        project_id: databaseData?.project_id || localStorageData?.project || null,
        project_phase_id: databaseData?.project_phase_id || localStorageData?.projectPhase || null,
        source: databaseData ? 'database' : localStorageData ? 'localStorage' : 'none',
        updated_at: databaseData?.updated_at || localStorageData?.updatedAt || null
      };

      console.log('[ActiveEntitiesService] Loaded active entities:', mergedData);
      return mergedData;
      
    } catch (error) {
      console.error('[ActiveEntitiesService] Error loading active entities:', error);
      
      // Fallback to localStorage only
      const localStorageData = this.loadFromLocalStorage();
      if (localStorageData) {
        return {
          company_id: localStorageData.company || null,
          organisation_id: localStorageData.organisation || null,
          project_id: localStorageData.project || null,
          project_phase_id: localStorageData.projectPhase || null,
          source: 'localStorage',
          updated_at: localStorageData.updatedAt || null
        };
      }
      
      return null;
    }
  }

  /**
   * Load active entities from localStorage
   */
  loadFromLocalStorage() {
    try {
      const stored = localStorage.getItem('activeEntitySettings');
      if (stored) {
        const parsed = JSON.parse(stored);
        console.log('[ActiveEntitiesService] Loaded from localStorage:', parsed);
        return parsed;
      }
    } catch (error) {
      console.error('[ActiveEntitiesService] Error loading from localStorage:', error);
    }
    return null;
  }

  /**
   * Load active entities from Supabase database
   */
  async loadFromDatabase() {
    try {
      if (!this.supabaseClient) {
        await this.initialize();
      }

      // Get current user
      const userResponse = await this.supabaseClient.auth.getUser();
      let userId = null;
      
      if (userResponse.data.user && userResponse.data.user.id) {
        userId = userResponse.data.user.id;
      } else {
        // Development mode - use NULL user_id
        userId = null;
      }

            // Query the active entities table
            const query = userId 
                ? this.supabaseClient
                    .from('active_entities')
                    .select('company_id, organisation_id, project_id, project_phase_id, updated_at')
                    .eq('user_id', userId)
                    .single()
                : this.supabaseClient
                    .from('active_entities')
                    .select('company_id, organisation_id, project_id, project_phase_id, updated_at')
                    .is('user_id', null)
                    .single();

      const { data, error } = await query;

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows found - this is normal for new users
          console.log('[ActiveEntitiesService] No active entities found in database');
          return null;
        }
        throw error;
      }

      console.log('[ActiveEntitiesService] Loaded from database:', data);
      return data;
      
    } catch (error) {
      console.error('[ActiveEntitiesService] Error loading from database:', error);
      return null;
    }
  }

  /**
   * Save active entities to both localStorage and database
   */
  async saveActiveEntities(entities) {
    try {
      // Save to localStorage first (immediate)
      this.saveToLocalStorage(entities);
      
      // Then save to database (persistent)
      await this.saveToDatabase(entities);
      
      console.log('[ActiveEntitiesService] Saved active entities:', entities);
      return true;
      
    } catch (error) {
      console.error('[ActiveEntitiesService] Error saving active entities:', error);
      return false;
    }
  }

  /**
   * Save to localStorage
   */
  saveToLocalStorage(entities) {
    try {
      const storageData = {
        company: entities.company_id,
        organisation: entities.organisation_id,
        project: entities.project_id,
        projectPhase: entities.project_phase_id,
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem('activeEntitySettings', JSON.stringify(storageData));
      console.log('[ActiveEntitiesService] Saved to localStorage:', storageData);
      
    } catch (error) {
      console.error('[ActiveEntitiesService] Error saving to localStorage:', error);
    }
  }

  /**
   * Save to database
   */
  async saveToDatabase(entities) {
    try {
      if (!this.supabaseClient) {
        await this.initialize();
      }

      // Get current user
      const userResponse = await this.supabaseClient.auth.getUser();
      let userId = null;
      
      if (userResponse.data.user && userResponse.data.user.id) {
        userId = userResponse.data.user.id;
      } else {
        // Development mode - use NULL user_id
        userId = null;
      }

      const { error } = await this.supabaseClient
        .from('active_entities')
        .upsert({
          user_id: userId,
          company_id: entities.company_id || null,
          organisation_id: entities.organisation_id || null,
          project_id: entities.project_id || null,
          project_phase_id: entities.project_phase_id || null
        }, {
          onConflict: 'user_id'
        });

      if (error) {
        throw error;
      }

      console.log('[ActiveEntitiesService] Saved to database successfully');
      
    } catch (error) {
      console.error('[ActiveEntitiesService] Error saving to database:', error);
      throw error;
    }
  }

  /**
   * Clear active entities from both localStorage and database
   */
  async clearActiveEntities() {
    try {
      // Clear localStorage
      localStorage.removeItem('activeEntitySettings');
      
      // Clear database
      if (this.supabaseClient) {
        const userResponse = await this.supabaseClient.auth.getUser();
        let userId = null;
        
        if (userResponse.data.user && userResponse.data.user.id) {
          userId = userResponse.data.user.id;
        }

        const deleteQuery = userId 
          ? this.supabaseClient
              .from('active_entities')
              .delete()
              .eq('user_id', userId)
          : this.supabaseClient
              .from('active_entities')
              .delete()
              .is('user_id', null);

        await deleteQuery;
      }
      
      console.log('[ActiveEntitiesService] Cleared active entities');
      return true;
      
    } catch (error) {
      console.error('[ActiveEntitiesService] Error clearing active entities:', error);
      return false;
    }
  }
}

// Export singleton instance
const activeEntitiesService = new ActiveEntitiesService();
export default activeEntitiesService;
