import path from 'path';
import fs from 'fs/promises';
import { getSupabaseServerClient } from '../utils/supabase-server-client.js'; // Import the new server-side Supabase client

// Conditional import of pg - only if PostgreSQL environment variables are available
let Pool = null;
try {
  if (process.env.PG_HOST && process.env.PG_USER && process.env.PG_PASSWORD && process.env.PG_DATABASE) {
    const pgModule = await import('pg');
    Pool = pgModule.Pool;
  }
} catch (error) {
  console.warn('PostgreSQL (pg) package not available or not configured. Using Supabase only.');
}

// Helper to format page numbers to 5 digits (e.g., "880" -> "00880")
const formatPageNumber = (page) => {
  const pageStr = String(page);
  return pageStr.padStart(5, '0');
};

class UISettingsController {
    constructor() {
        this.pool = Pool ? new Pool() : null; // Only create pool if pg is available
    }
    
    // List all HTML files in the public directory
    async listHtmlFiles(req, res) {
        try {
            const publicDir = path.join(__dirname, '../../client/public');
            const files = await this.walkDir(publicDir);
            const htmlFiles = files.filter(file => file.endsWith('.html'));
            
            res.json(htmlFiles.map(file => file.replace(publicDir, '')));
        } catch (error) {
            console.error('Error listing HTML files:', error);
            res.status(500).json({ error: 'Failed to list HTML files' });
        }
    }
    
    // Recursively walk directory to find all files
    async walkDir(dir) {
        const files = await fs.readdir(dir);
        const allFiles = await Promise.all(
            files.map(async file => {
                const filePath = path.join(dir, file);
                const stats = await fs.stat(filePath);
                
                if (stats.isDirectory()) {
                    return this.walkDir(filePath);
                } else {
                    return filePath;
                }
            })
        );
        
        return allFiles.flat();
    }
    
    // New function to get a specific modal configuration by modal_key and sector
    async getModalConfiguration(req, res) {
        const { modal_key, sector = 'construction' } = req.params; // Default to 'construction'
        console.log(`[UISettingsController] Attempting to fetch modal configuration for key: ${modal_key}, sector: ${sector}`);

        if (!modal_key) {
            return res.status(400).json({ error: "Modal key parameter is required." });
        }

        try {
            const supabase = getSupabaseServerClient(req); // Get Supabase client for this request
            const { data, error } = await supabase
                .from('modal_configurations')
                .select('*')
                .eq('modal_key', modal_key)
                .eq('sector', sector) // Filter by sector
                .maybeSingle();

            if (error) {
                console.error(`[UISettingsController] Error fetching modal configuration from Supabase for key ${modal_key}, sector ${sector}:`, error);
                return res.status(500).json({ error: error.message });
            }

            if (!data) {
                console.warn(`[UISettingsController] Modal configuration not found for key: ${modal_key}, sector: ${sector}.`);
                return res.status(404).json({ error: `Modal configuration not found for key: ${modal_key}, sector: ${sector}` });
            }

            console.log(`[UISettingsController] Modal configuration fetched successfully for key ${modal_key}, sector ${sector}:`, data);
            res.status(200).json(data);

        } catch (error) {
            console.error(`[UISettingsController] Unexpected error fetching modal configuration for key ${modal_key}, sector ${sector}:`, error);
            res.status(500).json({ error: "An unexpected error occurred." });
        }
    }

    // Update UI settings in database
    async updateUISettings(req, res) {
        if (!this.pool) {
            console.error('PostgreSQL pool not available. UI settings update requires direct database access.');
            return res.status(500).json({ error: 'Database connection not available for UI settings update' });
        }

        const client = await this.pool.connect();
        
        try {
            await client.query('BEGIN');
            
            const { settings } = req.body;
            
            // First, mark all existing modal settings as pending update
            await client.query(`
                UPDATE accordion_options 
                SET pending_update = true 
                WHERE setting_type = 'modal'
            `);
            
            // Update or insert new settings
            for (const setting of settings) {
                await client.query(`
                    INSERT INTO accordion_options (
                        setting_type,
                        section_id,
                        section_name,
                        description,
                        button_group,
                        visible,
                        pending_update
                    )
                    VALUES ($1, $2, $3, $4, $5, $6, false)
                    ON CONFLICT (section_id) DO UPDATE
                    SET 
                        section_name = EXCLUDED.section_name,
                        description = EXCLUDED.description,
                        button_group = EXCLUDED.button_group,
                        pending_update = false
                `, [
                    setting.setting_type,
                    setting.section_id,
                    setting.section_name,
                    setting.description,
                    setting.button_group,
                    setting.visible
                ]);
            }
            
            // Remove any modal settings that weren't updated (no longer exist)
            await client.query(`
                DELETE FROM accordion_options 
                WHERE setting_type = 'modal' 
                AND pending_update = true
            `);
            
            await client.query('COMMIT');
            
            res.json({ message: 'UI settings updated successfully' });
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Error updating UI settings:', error);
            res.status(500).json({ error: 'Failed to update UI settings' });
        } finally {
            client.release();
        }
    }
}

export default new UISettingsController();
