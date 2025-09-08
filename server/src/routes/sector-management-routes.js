// server/src/routes/sector-management-routes.js
console.log("[SectorManagementRoutes] Module loaded."); // Debugging log
import express from 'express';
import { promises as fs } from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { getCustomerConfig } from '../../app.js';

// Conditional import of pg - only if PostgreSQL environment variables are available
let Pool = null;
try {
  if (process.env.PG_HOST && process.env.PG_USER && process.env.PG_PASSWORD && process.env.PG_DATABASE) {
    const pgModule = await import('pg');
    Pool = pgModule.Pool;
  }
} catch (error) {
  console.warn('PostgreSQL (pg) package not available or not configured in sector-management-routes. Using Supabase only.');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Lazy initialization of Supabase client and PostgreSQL pool
let supabase;
let pgPool;
let isSupabaseInitialized = false;
let isPgPoolInitialized = false;

// Function to initialize Supabase client when needed
function initializeSupabase() {
  if (isSupabaseInitialized) {
    return supabase;
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  console.log(`[SectorManagementRoutes] Lazy init - Environment check - URL: ${supabaseUrl ? 'SET' : 'MISSING'}, AnonKey: ${supabaseAnonKey ? 'SET' : 'MISSING'}, ServiceKey: ${supabaseServiceKey ? 'SET' : 'MISSING'}`);

  if (supabaseUrl && (supabaseAnonKey || supabaseServiceKey)) {
    try {
      const supabaseKey = supabaseServiceKey || supabaseAnonKey;
      supabase = createClient(supabaseUrl, supabaseKey);
      isSupabaseInitialized = true;
      console.log('Supabase client initialized successfully in sector-management-routes (lazy).');
      return supabase;
    } catch (error) {
      console.error('Error initializing Supabase client in sector-management-routes:', error);
      return null;
    }
  } else {
    console.warn('Supabase URL or Anon Key/Service Key is missing in sector-management-routes. Supabase functionality will be limited.');
    return null;
  }
}

// Function to initialize PostgreSQL pool when needed
function initializePgPool() {
  if (isPgPoolInitialized) {
    return pgPool;
  }

  if (!Pool) {
    console.warn('PostgreSQL Pool class not available. Direct DB access for migrations will be limited.');
    return null;
  }

  try {
    const PG_HOST = process.env.PG_HOST;
    const PG_PORT = process.env.PG_PORT;
    const PG_DATABASE = process.env.PG_DATABASE;
    const PG_USER = process.env.PG_USER;
    const PG_PASSWORD = process.env.PG_PASSWORD;

    console.log(`[SectorManagementRoutes] Lazy init - PG Environment check - HOST: ${PG_HOST ? 'SET' : 'MISSING'}, PORT: ${PG_PORT ? 'SET' : 'MISSING'}, DB: ${PG_DATABASE ? 'SET' : 'MISSING'}, USER: ${PG_USER ? 'SET' : 'MISSING'}, PASSWORD: ${PG_PASSWORD ? 'SET' : 'MISSING'}`);

    if (!PG_HOST || !PG_PORT || !PG_DATABASE || !PG_USER || !PG_PASSWORD) {
      console.warn('Missing PostgreSQL environment variables. Direct DB access for migrations will be limited.');
      return null;
    } else {
      const connectionString = `postgresql://${PG_USER}:${PG_PASSWORD}@${PG_HOST}:${PG_PORT}/${PG_DATABASE}`;
      pgPool = new Pool({ connectionString });
      isPgPoolInitialized = true;
      console.log('PostgreSQL Pool initialized successfully for direct access in sector-management-routes (lazy).');
      return pgPool;
    }
  } catch (error) {
    console.error('Error initializing PostgreSQL Pool in sector-management-routes:', error);
    return null;
  }
}

// Helper functions
const formatPageNumber = (num) => String(num).padStart(5, '0');
const slugify = (text) => {
    const slug = text
        .toString()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-');
    return slug === '' ? 'untitled-page' : slug; // Return a default slug if empty
};

// Sector Management Controller
class SectorManagementController {
    constructor() {
        console.log("[SectorManagementController] Instance created.");
    }

    // GET /api/sectors - List all sectors
    async getAllSectors(req, res) {
        try {
            console.log("[SectorManagementController] getAllSectors called.");
            
            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Supabase client not initialized'
                });
            }

            const { data, error } = await supabaseClient
                .from('sectors')
                .select('*')
                .order('sector_name');

            if (error) {
                console.error('Error fetching sectors:', error);
                return res.status(500).json({ 
                    error: 'Database error',
                    message: error.message 
                });
            }

            console.log(`[SectorManagementController] Retrieved ${data?.length || 0} sectors. Data:`, JSON.stringify(data, null, 2));
            res.status(200).json({ sectors: data || [] });

        } catch (error) {
            console.error('Error in getAllSectors:', error);
            res.status(500).json({ 
                error: 'Internal server error',
                message: error.message 
            });
        }
    }

    // POST /api/sectors - Create new sector
    async createSector(req, res) {
        try {
            console.log("[SectorManagementController] createSector called.");
            const { sector_name, page_number_prefix_start, page_number_prefix_end, is_active = true } = req.body;

            if (!sector_name || !page_number_prefix_start || !page_number_prefix_end) {
                return res.status(400).json({ 
                    error: 'Missing required fields',
                    message: 'sector_name, page_number_prefix_start, and page_number_prefix_end are required'
                });
            }

            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Supabase client not initialized'
                });
            }

            const { data, error } = await supabaseClient
                .from('sectors')
                .insert([{
                    sector_name,
                    page_number_prefix_start: parseInt(page_number_prefix_start),
                    page_number_prefix_end: parseInt(page_number_prefix_end),
                    is_active
                }])
                .select();

            if (error) {
                console.error('Error creating sector:', error);
                return res.status(500).json({ 
                    error: 'Database error',
                    message: error.message 
                });
            }

            console.log(`[SectorManagementController] Created sector: ${sector_name}`);
            res.status(201).json({ 
                message: 'Sector created successfully',
                sector: data[0] 
            });

        } catch (error) {
            console.error('Error in createSector:', error);
            res.status(500).json({ 
                error: 'Internal server error',
                message: error.message 
            });
        }
    }

    // PUT /api/sectors/:id - Update sector
    async updateSector(req, res) {
        try {
            console.log("[SectorManagementController] updateSector called.");
            const { id } = req.params;
            const { sector_name, page_number_prefix_start, page_number_prefix_end, is_active } = req.body;

            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Supabase client not initialized'
                });
            }

            const updateData = {};
            if (sector_name !== undefined) updateData.sector_name = sector_name;
            if (page_number_prefix_start !== undefined) updateData.page_number_prefix_start = parseInt(page_number_prefix_start);
            if (page_number_prefix_end !== undefined) updateData.page_number_prefix_end = parseInt(page_number_prefix_end);
            if (is_active !== undefined) updateData.is_active = is_active;

            const { data, error } = await supabaseClient
                .from('sectors')
                .update(updateData)
                .eq('sector_id', id)
                .select();

            if (error) {
                console.error('Error updating sector:', error);
                return res.status(500).json({ 
                    error: 'Database error',
                    message: error.message 
                });
            }

            if (!data || data.length === 0) {
                return res.status(404).json({ 
                    error: 'Sector not found',
                    message: `No sector found with ID: ${id}`
                });
            }

            console.log(`[SectorManagementController] Updated sector: ${id}`);
            res.status(200).json({ 
                message: 'Sector updated successfully',
                sector: data[0] 
            });

        } catch (error) {
            console.error('Error in updateSector:', error);
            res.status(500).json({ 
                error: 'Internal server error',
                message: error.message 
            });
        }
    }

    // DELETE /api/sectors/:id - Delete sector
    async deleteSector(req, res) {
        try {
            console.log("[SectorManagementController] deleteSector called.");
            const { id } = req.params;

            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Supabase client not initialized'
                });
            }

            const { data, error } = await supabaseClient
                .from('sectors')
                .delete()
                .eq('sector_id', id)
                .select();

            if (error) {
                console.error('Error deleting sector:', error);
                return res.status(500).json({ 
                    error: 'Database error',
                    message: error.message 
                });
            }

            if (!data || data.length === 0) {
                return res.status(404).json({ 
                    error: 'Sector not found',
                    message: `No sector found with ID: ${id}`
                });
            }

            console.log(`[SectorManagementController] Deleted sector: ${id}`);
            res.status(200).json({ 
                message: 'Sector deleted successfully',
                sector: data[0] 
            });

        } catch (error) {
            console.error('Error in deleteSector:', error);
            res.status(500).json({ 
                error: 'Internal server error',
                message: error.message 
            });
        }
    }

    // POST /api/sectors/migrate - Execute database migration
    async applyDatabaseMigration(req, res) {
        try {
            console.log("[SectorManagementController] applyDatabaseMigration called.");

            const pgPoolInstance = initializePgPool();
            const supabaseClient = initializeSupabase();

            if (!pgPoolInstance && !supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Neither PostgreSQL pool nor Supabase client is initialized'
                });
            }

            // Read the migration SQL file
            const migrationPath = path.resolve(__dirname, '../../../sql/add_sector_management_tables.sql');
            const migrationSQL = await fs.readFile(migrationPath, 'utf8');

            let result;
            // Use direct PostgreSQL connection for complex migrations if available, otherwise try Supabase RPC
            if (pgPoolInstance) {
                const client = await pgPoolInstance.connect();
                try {
                    result = await client.query(migrationSQL);
                    console.log('Migration executed successfully via PostgreSQL pool');
                } finally {
                    client.release();
                }
            } else if (supabaseClient) {
                // Fallback to Supabase RPC for simpler operations if direct PG is not available
                const { data, error } = await supabaseClient.rpc('exec_sql', { sql: migrationSQL });
                if (error) throw error;
                result = data;
                console.log('Migration executed successfully via Supabase RPC');
            } else {
                throw new Error('No database connection available for migration.');
            }

            // Insert initial sector data (if not already present)
            await this.insertInitialSectorData();

            res.status(200).json({ 
                message: 'Database migration applied successfully',
                result: 'Migration completed'
            });

        } catch (error) {
            console.error('Error in applyDatabaseMigration:', error);
            res.status(500).json({ 
                error: 'Migration failed',
                message: error.message 
            });
        }
    }

    // POST /api/pages/migrate - Execute pages table migration
    async applyPagesTableMigration(req, res) {
        try {
            console.log("[SectorManagementController] applyPagesTableMigration called.");

            const pgPoolInstance = initializePgPool();
            const supabaseClient = initializeSupabase();

            if (!pgPoolInstance && !supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Neither PostgreSQL pool nor Supabase client is initialized'
                });
            }

            // Read the migration SQL file for pages table
            const migrationPath = path.resolve(__dirname, '../../../sql/add_pages_table.sql');
            const migrationSQL = await fs.readFile(migrationPath, 'utf8');

            let result;
            if (pgPoolInstance) {
                const client = await pgPoolInstance.connect();
                try {
                    result = await client.query(migrationSQL);
                    console.log('Pages table migration executed successfully via PostgreSQL pool');
                } finally {
                    client.release();
                }
            } else if (supabaseClient) {
                const { data, error } = await supabaseClient.rpc('exec_sql', { sql: migrationSQL });
                if (error) throw error;
                result = data;
                console.log('Pages table migration executed successfully via Supabase RPC');
            } else {
                throw new Error('No database connection available for pages table migration.');
            }

            res.status(200).json({ 
                message: 'Pages table migration applied successfully',
                result: 'Pages table migration completed'
            });

        } catch (error) {
            console.error('Error in applyPagesTableMigration:', error);
            res.status(500).json({ 
                error: 'Pages table migration failed',
                message: error.message 
            });
        }
    }

    // POST /api/pages/populate-realistic - Populate pages table with realistic data
    async populateRealisticPages(req, res) {
        try {
            console.log("[SectorManagementController] populateRealisticPages called.");

            const pgPoolInstance = initializePgPool();
            const supabaseClient = initializeSupabase();

            if (!pgPoolInstance && !supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Neither PostgreSQL pool nor Supabase client is initialized'
                });
            }

            // Read the realistic pages population SQL file
            const populatePath = path.resolve(__dirname, '../../../sql/populate_pages_table_realistic.sql');
            const populateSQL = await fs.readFile(populatePath, 'utf8');

            let result;
            if (pgPoolInstance) {
                const client = await pgPoolInstance.connect();
                try {
                    result = await client.query(populateSQL);
                    console.log('Realistic pages population executed successfully via PostgreSQL pool');
                } finally {
                    client.release();
                }
            } else if (supabaseClient) {
                const { data, error } = await supabaseClient.rpc('exec_sql', { sql: populateSQL });
                if (error) throw error;
                result = data;
                console.log('Realistic pages population executed successfully via Supabase RPC');
            } else {
                throw new Error('No database connection available for realistic pages population.');
            }

            res.status(200).json({ 
                message: 'Realistic pages table populated successfully',
                result: 'Realistic pages population completed'
            });

        } catch (error) {
            console.error('Error in populateRealisticPages:', error);
            res.status(500).json({ 
                error: 'Realistic pages population failed',
                message: error.message 
            });
        }
    }

    // Helper method to insert initial sector data
    async insertInitialSectorData() {
        try {
            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                throw new Error('Supabase client not available for inserting initial sector data');
            }

            const initialSectors = [
                {
                    sector_name: 'Templates - All',
                    page_number_prefix_start: 0,
                    page_number_prefix_end: 99999,
                    is_active: true
                },
                {
                    sector_name: 'Global',
                    page_number_prefix_start: 0,
                    page_number_prefix_end: 199,
                    is_active: true
                },
                {
                    sector_name: 'Engineering Procurement Construction Management',
                    page_number_prefix_start: 200,
                    page_number_prefix_end: 9999,
                    is_active: true
                },
                {
                    sector_name: 'Engineering Procurement Construction',
                    page_number_prefix_start: 10000,
                    page_number_prefix_end: 19999,
                    is_active: true
                },
                {
                    sector_name: 'Contractor',
                    page_number_prefix_start: 20000,
                    page_number_prefix_end: 29999,
                    is_active: true
                },
                {
                    sector_name: 'Judicial',
                    page_number_prefix_start: 30000,
                    page_number_prefix_end: 39999,
                    is_active: true
                }
            ];

            for (const sector of initialSectors) {
                const { error } = await supabaseClient
                    .from('sectors')
                    .upsert(sector, { 
                        onConflict: 'sector_name',
                        ignoreDuplicates: true 
                    });

                if (error && !error.message.includes('duplicate')) {
                    console.error(`Error inserting sector ${sector.sector_name}:`, error);
                }
            }

            console.log('Initial sector data inserted successfully');
        } catch (error) {
            console.error('Error inserting initial sector data:', error);
            throw error;
        }
    }

    // GET /api/pages - List all pages
    async getAllPages(req, res) {
        try {
            console.log("[SectorManagementController] getAllPages called.");
            const { organisation_id } = req.query;
            console.log(`[SectorManagementController] Fetching pages for organisation_id: ${organisation_id || 'all'}`);

            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                console.log("[SectorManagementController] Supabase not available, returning mock data");
                return res.status(200).json([
                    { id: "1", page_number: "0435", name: "Contracts Post-Award", description: "contracts-post-award", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "2", page_number: "0200", name: "Commercial", description: "commercial", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "3", page_number: "0300", name: "Construction", description: "construction", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "4", page_number: "0850", name: "Civil Engineering", description: "civil-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "5", page_number: "0860", name: "Electrical Engineering", description: "electrical-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "6", page_number: "0870", name: "Mechanical Engineering", description: "mechanical-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "7", page_number: "0900", name: "Document Control", description: "document-control", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "8", page_number: "1200", name: "Finance", description: "finance", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "9", page_number: "1500", name: "Human Resources", description: "human-resources", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "10", page_number: "1900", name: "Procurement", description: "procurement", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "11", page_number: "2050", name: "Information Technology", description: "information-technology", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "contractor-sector-uuid" },
                    { id: "12", page_number: "2400", name: "Safety", description: "safety", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" }
                ]);
            }

            let query = supabaseClient
                .from('pages')
                .select('page_id, page_prefix, page_name, page_slug, organisation_id, organisation_ids, sector_id');

            if (organisation_id) {
                console.log(`[SectorManagementController] FILTERING BY ORGANIZATION: ${organisation_id}`);

                // Get all pages first, then filter in JavaScript
                const { data: allPages, error } = await supabaseClient
                    .from('pages')
                    .select('page_id, page_prefix, page_name, page_slug, organisation_id, organisation_ids, sector_id');

                if (error) {
                    console.warn('Error fetching pages from database, returning mock data:', error.message);
                    return res.status(200).json([]);
                }

                console.log(`[SectorManagementController] Fetched all ${allPages?.length || 0} pages, now filtering for organization: ${organisation_id}`);

                // Filter pages manually in JavaScript - check both organisation_id and organisation_ids array
                const filteredPages = allPages?.filter(page => {
                    // Check primary organization ID
                    if (page.organisation_id === organisation_id) {
                        return true;
                    }

                    // Check organization IDs array
                    if (page.organisation_ids && Array.isArray(page.organisation_ids)) {
                        return page.organisation_ids.includes(organisation_id);
                    }

                    return false;
                }) || [];

                console.log(`[SectorManagementController] After filtering: ${filteredPages.length} pages for organization: ${organisation_id}`);

                // Transform data to match expected format
                const transformedFilteredData = filteredPages.map(page => ({
                    id: page.page_id,
                    page_number: page.page_prefix,
                    name: page.page_name,
                    description: page.page_slug,
                    organisation_id: page.organisation_id,
                    organisation_ids: page.organisation_ids || (page.organisation_id ? [page.organisation_id] : []),
                    sector_id: page.sector_id
                }));

                console.log(`[SectorManagementController] Returning ${transformedFilteredData?.length || 0} filtered pages`);
                return res.status(200).json(transformedFilteredData);
            } else {
                console.log(`[SectorManagementController] NO ORGANIZATION FILTER - RETURNING ALL`);
            }

            const { data, error } = await query.order('page_prefix');

            if (error) {
                console.warn('Error fetching pages from database, returning mock data:', error.message);
                return res.status(200).json([
                    { id: "1", page_number: "0435", name: "Contracts Post-Award", description: "contracts-post-award", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "2", page_number: "0200", name: "Commercial", description: "commercial", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "3", page_number: "0300", name: "Construction", description: "construction", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "4", page_number: "0850", name: "Civil Engineering", description: "civil-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "5", page_number: "0860", name: "Electrical Engineering", description: "electrical-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "6", page_number: "0870", name: "Mechanical Engineering", description: "mechanical-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "7", page_number: "0900", name: "Document Control", description: "document-control", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "8", page_number: "1200", name: "Finance", description: "finance", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "9", page_number: "1500", name: "Human Resources", description: "human-resources", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "10", page_number: "1900", name: "Procurement", description: "procurement", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                    { id: "11", page_number: "2050", name: "Information Technology", description: "information-technology", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "contractor-sector-uuid" },
                    { id: "12", page_number: "2400", name: "Safety", description: "safety", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" }
                ]);
            }

            // Transform data to match expected format
            const transformedData = data.map(page => ({
                id: page.page_id,
                page_number: page.page_prefix,
                name: page.page_name,
                description: page.page_slug,
                organisation_id: page.organisation_id,
                organisation_ids: page.organisation_ids || (page.organisation_id ? [page.organisation_id] : []),
                sector_id: page.sector_id
            }));

            console.log(`[SectorManagementController] Retrieved ${transformedData?.length || 0} pages. Data:`, JSON.stringify(transformedData, null, 2));
            res.status(200).json(transformedData || []);

        } catch (error) {
            console.error('Error in getAllPages:', error);
            // Return mock data on error
            res.status(200).json([
                { id: "1", page_number: "0435", name: "Contracts Post-Award", description: "contracts-post-award", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "2", page_number: "0200", name: "Commercial", description: "commercial", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "3", page_number: "0300", name: "Construction", description: "construction", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "4", page_number: "0850", name: "Civil Engineering", description: "civil-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "5", page_number: "0860", name: "Electrical Engineering", description: "electrical-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "6", page_number: "0870", name: "Mechanical Engineering", description: "mechanical-engineering", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "7", page_number: "0900", name: "Document Control", description: "document-control", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "8", page_number: "1200", name: "Finance", description: "finance", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "9", page_number: "1500", name: "Human Resources", description: "human-resources", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "10", page_number: "1900", name: "Procurement", description: "procurement", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" },
                { id: "11", page_number: "2050", name: "Information Technology", description: "information-technology", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "contractor-sector-uuid" },
                { id: "12", page_number: "2400", name: "Safety", description: "safety", organisation_id: "org-default-uuid", organisation_ids: ["org-default-uuid"], sector_id: "epcm-sector-uuid" }
            ]);
        }
    }

    // GET /api/pages/hierarchy - List all pages with hierarchical relationships
    async getPagesWithHierarchy(req, res) {
        try {
            console.log("[SectorManagementController] ========== ENHANCED SERVER LOGGING START ==========");
            console.log("[SectorManagementController] getPagesWithHierarchy called.");
            console.log("[SectorManagementController] Request timestamp:", new Date().toISOString());
            console.log("[SectorManagementController] Request headers:", JSON.stringify(req.headers, null, 2));
            console.log("[SectorManagementController] Request query:", JSON.stringify(req.query, null, 2));
            console.log("[SectorManagementController] Request method:", req.method);
            console.log("[SectorManagementController] Request URL:", req.url);
            
            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                console.error("[SectorManagementController] Supabase client not initialized");
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Supabase client not initialized'
                });
            }
            console.log("[SectorManagementController] Supabase client initialized successfully");

            // Query pages with parent information and sector details
            console.log("[SectorManagementController] Executing Supabase query...");
            console.log("[SectorManagementController] Query: SELECT page_id, page_prefix, page_name, page_slug, sector_id, organization_id, parent_page_id, display_order, created_at, updated_at, parent:parent_page_id(page_prefix, page_name), sectors(sector_name) FROM pages ORDER BY page_prefix");
            
            const { data, error } = await supabaseClient
                .from('pages')
                .select(`
                    page_id,
                    page_prefix,
                    page_name,
                    page_slug,
                    sector_id,
                    organization_id,
                    parent_page_id,
                    display_order,
                    created_at,
                    updated_at,
                    parent:parent_page_id(page_prefix, page_name),
                    sectors(sector_name)
                `)
                .order('page_prefix');

            console.log("[SectorManagementController] Supabase query completed");
            console.log("[SectorManagementController] Query error:", error);
            console.log("[SectorManagementController] Raw data length:", data?.length || 0);
            console.log("[SectorManagementController] Raw data sample (first 3):", data?.slice(0, 3));

            if (error) {
                console.error('[SectorManagementController] Error fetching pages with hierarchy:', {
                    error: error.message,
                    details: error.details,
                    hint: error.hint,
                    code: error.code
                });
                return res.status(500).json({ 
                    error: 'Database error',
                    message: error.message,
                    details: error.details
                });
            }

            if (!data) {
                console.warn("[SectorManagementController] No data returned from query");
                return res.status(200).json({ pages: [] });
            }

            if (!Array.isArray(data)) {
                console.error("[SectorManagementController] Data is not an array:", typeof data, data);
                return res.status(500).json({ 
                    error: 'Invalid data format',
                    message: 'Expected array but got ' + typeof data
                });
            }

            // Log unique organization IDs in the data
            const uniqueOrgIds = [...new Set(data.map(p => p.organization_id).filter(Boolean))];
            console.log("[SectorManagementController] Unique organization IDs in data:", uniqueOrgIds);

            // Log unique page prefixes
            const uniquePrefixes = [...new Set(data.map(p => p.page_prefix).filter(Boolean))];
            console.log("[SectorManagementController] Unique page prefixes:", uniquePrefixes.sort());

            // Transform the data to include parent information in a flatter structure
            console.log("[SectorManagementController] Transforming data...");
            const transformedData = data?.map((page, index) => {
                const transformed = {
                    page_id: page.page_id,
                    page_prefix: page.page_prefix,
                    page_name: page.page_name,
                    page_slug: page.page_slug,
                    sector_id: page.sector_id,
                    organization_id: page.organization_id,
                    parent_page_id: page.parent_page_id,
                    display_order: page.display_order,
                    created_at: page.created_at,
                    updated_at: page.updated_at,
                    parent_prefix: page.parent?.page_prefix || null,
                    parent_name: page.parent?.page_name || null,
                    sector_name: page.sectors?.sector_name || null
                };
                
                if (index < 5) { // Log first 5 transformations
                    console.log(`[SectorManagementController] Transformed page ${index + 1}:`, transformed);
                }
                
                return transformed;
            }) || [];

            console.log(`[SectorManagementController] Transformation complete. Total pages: ${transformedData.length}`);
            
            // Log organization distribution
            const orgDistribution = {};
            transformedData.forEach(page => {
                const orgId = page.organization_id || 'null';
                orgDistribution[orgId] = (orgDistribution[orgId] || 0) + 1;
            });
            console.log("[SectorManagementController] Organization distribution:", orgDistribution);

            // Prepare response
            const response = { pages: transformedData };
            console.log("[SectorManagementController] Response structure:", {
                hasPages: !!response.pages,
                pagesIsArray: Array.isArray(response.pages),
                pagesLength: response.pages?.length || 0
            });

            console.log(`[SectorManagementController] Sending response with ${transformedData.length} pages.`);
            console.log("[SectorManagementController] ========== ENHANCED SERVER LOGGING END ==========");
            
            res.status(200).json(response);

        } catch (error) {
            console.error('[SectorManagementController] ========== SERVER ERROR ==========');
            console.error('[SectorManagementController] Error in getPagesWithHierarchy:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            console.error('[SectorManagementController] ========== SERVER ERROR END ==========');
            
            res.status(500).json({ 
                error: 'Internal server error',
                message: error.message 
            });
        }
    }

    // POST /api/generate-sector-code - Generate new sector code and files OR add pages to existing sector
    async generateSectorCode(req, res) {
        try {
            console.log("[SectorManagementController] generateSectorCode called.");
            console.log("[SectorManagementController] Request body:", JSON.stringify(req.body, null, 2));
            
            const { sectorName, sectorId, rangeStart, rangeEnd, selectedSectorId, pageDescriptions } = req.body;

            // Check if this is adding pages to existing sector
            if (selectedSectorId && pageDescriptions) {
                return await this.addPagesToExistingSector(req, res);
            }

            // Original logic for creating new sector
            if (!sectorName || !rangeStart || !rangeEnd) {
                return res.status(400).json({ 
                    error: 'Missing required fields',
                    message: 'For new sector: sectorName, rangeStart, and rangeEnd are required. For adding pages: selectedSectorId and pageDescriptions are required.'
                });
            }

            // Generate SQL for sectors table
            const sectorSql = `
INSERT INTO public.sectors (sector_name, page_number_prefix_start, page_number_prefix_end)
VALUES ('${sectorName}', ${rangeStart}, ${rangeEnd})
ON CONFLICT (sector_name) DO UPDATE SET
  page_number_prefix_start = EXCLUDED.page_number_prefix_start,
  page_number_prefix_end = EXCLUDED.page_number_prefix_end;`;

            // Generate configuration updates
            const sectorConfigUpdate = `
// Add to this.sectors array in client/src/common/js/config/0200-sector-config.js
{
    sector_id: '${slugify(sectorName)}-sector-uuid',
    sector_name: '${sectorName}',
    is_active: true,
    page_number_prefix_start: ${rangeStart},
    page_number_prefix_end: ${rangeEnd}
},`;

            const displayMappingsUpdate = `
// Add to sectionMappings.sectors in client/src/common/js/ui/0200-ui-display-mappings.js
${slugify(sectorName)}: { id: '${slugify(sectorName)}', title: '${sectorName}', rangeStart: ${rangeStart}, rangeEnd: ${rangeEnd} },`;

            const instructions = `
/* --- SECTOR CREATION INSTRUCTIONS --- */

1. Database Migration:
${sectorSql}

2. Frontend Configuration Updates:

// Update client/src/common/js/config/0200-sector-config.js
${sectorConfigUpdate}

// Update client/src/common/js/ui/0200-ui-display-mappings.js
${displayMappingsUpdate}

3. Page Assignment:
   - For pages that should belong to this sector, update their 'sector' property in ui-display-mappings.js
   - Use sector ID: '${slugify(sectorName)}'

4. Build and Test:
   - Run: cd client && npm run build
   - Test sector switching functionality
   - Verify accordion filtering works correctly

5. Additional Steps:
   - Consider creating dedicated pages for this sector
   - Update any existing page mappings as needed
   - Test navigation and page accessibility
`;

            res.status(200).json({ 
                message: 'Sector code generated successfully',
                sql: sectorSql,
                configUpdates: {
                    sectorConfig: sectorConfigUpdate,
                    displayMappings: displayMappingsUpdate
                },
                instructions: instructions
            });

        } catch (error) {
            console.error('Error in generateSectorCode:', error);
            res.status(500).json({ 
                error: 'Code generation failed',
                message: error.message 
            });
        }
    }

    // Helper method to add pages to existing sector
    async addPagesToExistingSector(req, res) {
        try {
            console.log("[SectorManagementController] addPagesToExistingSector called.");
            console.log("[SectorManagementController] Full request body:", JSON.stringify(req.body, null, 2));
            const { selectedSectorId, pageDescriptions, organization } = req.body; // Destructure organization

            console.log("[SectorManagementController] selectedSectorId:", selectedSectorId);
            console.log("[SectorManagementController] pageDescriptions:", pageDescriptions);
            console.log("[SectorManagementController] pageDescriptions type:", typeof pageDescriptions);
            console.log("[SectorManagementController] pageDescriptions isArray:", Array.isArray(pageDescriptions));
            console.log("[SectorManagementController] pageDescriptions length:", pageDescriptions?.length);
            console.log("[SectorManagementController] organization payload:", organization);

            if (!selectedSectorId || !pageDescriptions || !Array.isArray(pageDescriptions)) {
                console.log("[SectorManagementController] Validation failed - missing required fields");
                return res.status(400).json({ 
                    error: 'Missing required fields',
                    message: 'selectedSectorId and pageDescriptions (array) are required'
                });
            }

            if (!organization || (!organization.organization_id && !organization.organization_name)) {
                console.log("[SectorManagementController] Validation failed - missing organization info");
                return res.status(400).json({
                    error: 'Missing organization information',
                    message: 'Either organization_id or organization_name is required.'
                });
            }

            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Supabase client not initialized'
                });
            }

            // Get sector details
            const { data: sector, error: sectorError } = await supabaseClient
                .from('sectors')
                .select('*')
                .eq('sector_id', selectedSectorId)
                .single();

            if (sectorError || !sector) {
                return res.status(404).json({ 
                    error: 'Sector not found',
                    message: `No sector found with ID: ${selectedSectorId}`
                });
            }

            // Generate page configurations
            const pageConfigs = [];
            let currentPageNumber = sector.page_number_prefix_start;

            console.log("[SectorManagementController] Starting page generation...");
            console.log("[SectorManagementController] Processing", pageDescriptions.length, "page descriptions");
            console.log("[SectorManagementController] Page descriptions received:", JSON.stringify(pageDescriptions, null, 2));

            console.log("[SectorManagementController] Processing organization information...");
            let assignedOrganizationId = organization.organization_id;
            let newOrganizationCreated = false;

            if (organization.organization_name && !organization.organization_id) {
                // This is a new organization, create it in the database
                console.log(`[SectorManagementController] Creating new organization: ${organization.organization_name}`);
                
                try {
                    // First, check if organization already exists
                    const { data: existingOrg, error: checkError } = await supabaseClient
                        .from('companies')
                        .select('id, name')
                        .eq('name', organization.organization_name)
                        .single();
                    
                    if (existingOrg) {
                        // Organization already exists, use it
                        assignedOrganizationId = `org-${existingOrg.id}-uuid`;
                        console.log(`[SectorManagementController] Organization already exists with ID: ${assignedOrganizationId}`);
                    } else {
                        // Create new organization
                        const { data: newOrgData, error: newOrgError } = await supabaseClient
                            .from('companies')
                            .insert([{
                                name: organization.organization_name
                            }])
                            .select();

                        if (newOrgError) {
                            console.error('Error creating new organization:', newOrgError);
                            return res.status(500).json({
                                error: 'Database error',
                                message: `Failed to create new organization: ${newOrgError.message}`
                            });
                        }
                        
                        if (!newOrgData || newOrgData.length === 0) {
                            return res.status(500).json({
                                error: 'Database error',
                                message: 'Failed to create new organization: No data returned'
                            });
                        }
                        
                        assignedOrganizationId = `org-${newOrgData[0].id}-uuid`;
                        newOrganizationCreated = true;
                        console.log(`[SectorManagementController] New organization created with ID: ${assignedOrganizationId}`);
                    }
                    
                } catch (dbError) {
                    console.error('Database operation failed:', dbError);
                    return res.status(500).json({
                        error: 'Database error',
                        message: `Database operation failed: ${dbError.message}`
                    });
                }
            } else if (organization.organization_id) {
                console.log(`[SectorManagementController] Assigning to existing organization with ID: ${organization.organization_id}`);
            } else {
                // Fallback if neither ID nor name is provided (should be caught by validation, but for safety)
                console.warn("[SectorManagementController] No organization name or ID provided, defaulting to a generic ID.");
                assignedOrganizationId = 'org-default-uuid'; // Provide a fallback ID
            }

            console.log(`[SectorManagementController] Final assignedOrganizationId: ${assignedOrganizationId}`); // Add this log

            // Find the next available page number in the sector range
            // This is a simplified approach - in a real system you'd check existing pages
            const parentChildRelationships = [];
            
            for (let i = 0; i < pageDescriptions.length; i++) {
                const pageDesc = pageDescriptions[i];
                console.log(`[SectorManagementController] Processing page ${i + 1}/${pageDescriptions.length}: "${pageDesc}"`);

                // Handle parent > child format for sub-pages
                let parentPageName = null;
                let actualPageName = pageDesc;
                let isSubPage = false;
                
                if (pageDesc.includes(' > ')) {
                    const parts = pageDesc.split(' > ');
                    parentPageName = parts[0].trim();
                    actualPageName = parts[1].trim();
                    isSubPage = true;
                    console.log(`[SectorManagementController] Detected sub-page: parent="${parentPageName}", child="${actualPageName}"`);
                }

                if (currentPageNumber > sector.page_number_prefix_end) {
                    console.log("[SectorManagementController] Sector range exceeded at page", i + 1);
                    return res.status(400).json({
                        error: 'Sector range exceeded',
                        message: `Cannot add more pages. Sector range (${sector.page_number_prefix_start}-${sector.page_number_prefix_end}) exceeded.`
                    });
                }

                const pageNumber = formatPageNumber(currentPageNumber);
                const pageSlug = slugify(actualPageName.trim()); // Use actualPageName instead of pageDesc

                const pageConfig = {
                    pageNumber,
                    pageDesc: actualPageName.trim(), // Store the actual page name (without parent part)
                    pageSlug: pageSlug,
                    fileName: `${pageNumber}-${pageSlug}.html`,
                    componentName: `${pageNumber}-${pageSlug}`,
                    sectorId: selectedSectorId,
                    sectorName: sector.sector_name,
                    organizationId: assignedOrganizationId,
                    originalDescription: pageDesc, // Keep the original description for reference
                    parentPageName: parentPageName,
                    isSubPage: isSubPage
                };

                console.log(`[SectorManagementController] Generated config for page ${i + 1}:`, pageConfig);
                pageConfigs.push(pageConfig);

                currentPageNumber += 5; // Increment by 5 to leave room for sub-pages
            }

            console.log("[SectorManagementController] Final pageConfigs array:", pageConfigs);
            console.log("[SectorManagementController] Total pages generated:", pageConfigs.length);

            // Create page files and directories
            const basePagesDir = path.resolve(__dirname, '../../../client/src/pages');

            for (const config of pageConfigs) {
                console.log(`[SectorManagementController] Debugging config for directory creation:`, config);
                const pageDir = path.join(basePagesDir, `${config.pageNumber}-${config.pageSlug}`);
                const componentsDir = path.join(pageDir, 'components');
                console.log(`[SectorManagementController] Constructed pageDir: ${pageDir}`);
                console.log(`[SectorManagementController] Constructed componentsDir: ${componentsDir}`);

                try { // Add try-catch around file system operations
                    await fs.mkdir(pageDir, { recursive: true }); // Ensure page directory exists
                    await fs.mkdir(componentsDir, { recursive: true }); // Ensure components directory exists
                    console.log(`[SectorManagementController] Created directories: ${pageDir}, ${componentsDir}`);
                } catch (dirError) {
                    console.error(`[SectorManagementController] Error creating directory ${pageDir} or ${componentsDir}:`, dirError);
                    throw dirError; // Re-throw to propagate the error
                }

                // Create the main page component file (e.g., 00102-administration-page.js)
                const componentFilePath = path.join(componentsDir, `${config.pageNumber}-${config.pageSlug}-page.js`);
                const componentContent = `import React, { useState, useEffect } => "react";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import sectorConfig from "@common/js/config/00200-sector-config.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";

// Import page-specific CSS
import "../../../common/css/pages/${config.pageNumber}-${config.pageSlug}/${config.pageNumber}-${config.pageSlug}-style.css";

const ${config.componentName}Page = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  useEffect(() => {
    document.title = "${config.pageDesc}";
    const init = async () => {
      try {
        await sectorConfig.initialize();
        await organizationConfig.initialize();
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
      } catch (error) {
        console.error("Error during initialization:", error);
      }
    };
    init();
  }, []);

  const backgroundImagePath = getThemedImagePath('${config.pageNumber}.png'); // Assuming a default image based on prefix

  return (
    <div
      className="${config.pageNumber}-${config.pageSlug}-page page-background"
      style={{
        backgroundImage: \`url(\${backgroundImagePath})\`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%'
      }}
    >
      <div className="content-wrapper">
        <div className="main-content">
          <h1>${config.pageDesc}</h1>
          <p>This is the ${config.pageDesc} page content.</p>
          {/* Add your page-specific content here */}
        </div>
      </div>
    </div>
  );
};

export default ${config.componentName}Page;
`;
                try { // Add try-catch around file system operations
                    await fs.writeFile(componentFilePath, componentContent);
                    console.log(`[SectorManagementController] Created component file: ${componentFilePath}`);
                } catch (fileError) {
                    console.error(`[SectorManagementController] Error creating component file ${componentFilePath}:`, fileError);
                    throw fileError;
                }


                // Create the index.js file
                const indexFilePath = path.join(pageDir, 'index.js');
                const indexContent = `import ${config.componentName}Page from "./components/${config.pageNumber}-${config.pageSlug}-page.js";
export default ${config.componentName}Page;
`;
                try { // Add try-catch around file system operations
                    await fs.writeFile(indexFilePath, indexContent);
                    console.log(`[SectorManagementController] Created index file: ${indexFilePath}`);
                } catch (fileError) {
                    console.error(`[SectorManagementController] Error creating index file ${indexFilePath}:`, fileError);
                    throw fileError;
                }


                // Create the page-specific CSS directory and file
                const commonCssPagesDir = path.resolve(__dirname, '../../../client/src/common/css/pages');
                const pageCssDir = path.join(commonCssPagesDir, `${config.pageNumber}-${config.pageSlug}`);
                try { // Add try-catch around file system operations
                    await fs.mkdir(pageCssDir, { recursive: true }); // Ensure the page-specific CSS directory exists
                    console.log(`[SectorManagementController] Created CSS directory: ${pageCssDir}`);
                } catch (dirError) {
                    console.error(`[SectorManagementController] Error creating CSS directory ${pageCssDir}:`, dirError);
                    throw dirError;
                }


                const cssFilePath = path.join(pageCssDir, `${config.pageNumber}-${config.pageSlug}-style.css`);
                const cssContent = `/* Styles for ${config.pageDesc} page */
.${config.pageNumber}-${config.pageSlug}-page {
    /* Add your page-specific styles here */
}
`;
                try { // Add try-catch around file system operations
                    await fs.writeFile(cssFilePath, cssContent);
                    console.log(`[SectorManagementController] Created CSS file: ${cssFilePath}`);
                } catch (fileError) {
                    console.error(`[SectorManagementController] Error creating CSS file ${cssFilePath}:`, fileError);
                    throw fileError;
                }


                // Create a dummy background image file
                const defaultAssetsDir = path.resolve(__dirname, '../../../client/public/assets/default');
                try { // Add try-catch around file system operations
                    await fs.mkdir(defaultAssetsDir, { recursive: true }); // Ensure the default assets directory exists
                    console.log(`[SectorManagementController] Created default assets directory: ${defaultAssetsDir}`);
                } catch (dirError) {
                    console.error(`[SectorManagementController] Error creating default assets directory ${defaultAssetsDir}:`, dirError);
                    throw dirError;
                }


                const imageFileName = `${config.pageNumber}.png`;
                const imageFilePath = path.join(defaultAssetsDir, imageFileName);
                // A very small transparent PNG (1x1 pixel) as a placeholder
                const transparentPngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
                const imageContent = Buffer.from(transparentPngBase64, 'base64');
                try { // Add try-catch around file system operations
                    await fs.writeFile(imageFilePath, imageContent);
                    console.log(`[SectorManagementController] Created dummy background image: ${imageFilePath}`);
                } catch (fileError) {
                    console.error(`[SectorManagementController] Error creating image file ${imageFilePath}:`, fileError);
                    throw fileError;
                }
            }

            // Insert page data into the 'pages' table
            const pagesToInsert = pageConfigs.map(config => ({
                page_prefix: config.pageNumber,
                page_name: config.pageDesc,
                page_slug: config.pageSlug,
                sector_id: config.sectorId,
                organization_id: config.organizationId,
                parent_page_id: null, // Will be updated later for sub-pages
                display_order: config.isSubPage ? 1 : null
            }));

            console.log("[SectorManagementController] Inserting pages into database:", JSON.stringify(pagesToInsert, null, 2));
            const { data: insertedPages, error: insertError } = await supabaseClient
                .from('pages')
                .insert(pagesToInsert)
                .select();

            if (insertError) {
                console.error('Error inserting pages into database:', insertError);
                return res.status(500).json({
                    error: 'Database error',
                    message: `Failed to insert pages into database: ${insertError.message}`
                });
            }
            console.log(`[SectorManagementController] Successfully inserted ${insertedPages.length} pages into database.`);

            // Process parent-child relationships
            console.log("[SectorManagementController] Processing parent-child relationships...");
            
            // Group sub-pages by parent to assign proper display_order
            const parentChildGroups = {};
            
            for (let i = 0; i < pageConfigs.length; i++) {
                const config = pageConfigs[i];
                const insertedPage = insertedPages[i];
                
                if (config.isSubPage && config.parentPageName) {
                    console.log(`[SectorManagementController] Processing sub-page: ${config.pageDesc}, looking for parent: ${config.parentPageName}`);
                    
                    // Find the parent page in the inserted pages
                    const parentPageConfig = pageConfigs.find(p => 
                        p.pageDesc.toLowerCase() === config.parentPageName.toLowerCase() && 
                        !p.isSubPage
                    );
                    
                    if (parentPageConfig) {
                        const parentPageIndex = pageConfigs.indexOf(parentPageConfig);
                        const parentInsertedPage = insertedPages[parentPageIndex];
                        
                        console.log(`[SectorManagementController] Found parent page: ${parentInsertedPage.page_name} (ID: ${parentInsertedPage.page_id})`);
                        
                        // Initialize parent group if not exists
                        if (!parentChildGroups[parentInsertedPage.page_id]) {
                            parentChildGroups[parentInsertedPage.page_id] = [];
                        }
                        
                        // Add to parent group
                        parentChildGroups[parentInsertedPage.page_id].push({
                            childPage: insertedPage,
                            config: config
                        });
                    } else {
                        console.warn(`[SectorManagementController] Parent page "${config.parentPageName}" not found for sub-page "${config.pageDesc}"`);
                    }
                }
            }
            
            // Update parent-child relationships with proper display_order
            for (const [parentId, children] of Object.entries(parentChildGroups)) {
                for (let j = 0; j < children.length; j++) {
                    const { childPage, config } = children[j];
                    const displayOrder = j + 1; // Start from 1, increment for each child
                    
                    console.log(`[SectorManagementController] Updating ${config.pageDesc} with parent_id: ${parentId}, display_order: ${displayOrder}`);
                    
                    const { error: updateError } = await supabaseClient
                        .from('pages')
                        .update({ 
                            parent_page_id: parentId,
                            display_order: displayOrder 
                        })
                        .eq('page_id', childPage.page_id);

                    if (updateError) {
                        console.warn(`[SectorManagementController] Failed to update parent relationship for ${config.pageDesc}:`, updateError);
                    } else {
                        console.log(`[SectorManagementController] Successfully linked ${config.pageDesc} to parent with display_order ${displayOrder}`);
                    }
                }
            }


            const instructions = `
/* --- ADD PAGES TO SECTOR INSTRUCTIONS --- */

Sector: ${sector.sector_name} (${selectedSectorId})
Page Range: ${sector.page_number_prefix_start} - ${sector.page_number_prefix_end}
${newOrganizationCreated ? `\nNEW ORGANIZATION CREATED: ${organization.organization_name} (ID: ${assignedOrganizationId})` : ''}

PAGES CREATED:
${pageConfigs.map(config => `
- Page: ${config.pageDesc}
  - Directory: client/src/pages/${config.pageNumber}-${config.pageSlug}/
  - Main Component: client/src/pages/${config.pageNumber}-${config.pageSlug}/components/${config.pageNumber}-${config.pageSlug}-page.js
  - Entry Point: client/src/pages/${config.pageNumber}-${config.pageSlug}/index.js
  - CSS: client/src/common/css/pages/${config.pageNumber}-${config.pageSlug}/${config.pageNumber}-${config.pageSlug}-style.css
  - Background Image: client/public/assets/default/${config.pageNumber}.png
  - Page Number: ${config.pageNumber}
  - Assigned Organization ID: ${assignedOrganizationId}
`).join('')}

IMPLEMENTATION STEPS:

1. Page Files and Directories Created:
   - The necessary directories and React component files (including index.js and CSS) have been automatically created.
   - CSS files are located in 'client/src/common/css/pages/'.
   - Dummy background images are located in 'client/public/assets/default/'.

2. Update UI Display Mappings:
   - Add to client/src/common/js/ui/00200-ui-display-mappings.js
   - Update the appropriate section mappings to include these pages
   - Ensure sector property matches: '${slugify(sector.sector_name).replace('-', '')}'
   - Ensure 'allowedOrganizations' property includes the relevant organization ID (e.g., '${assignedOrganizationId}')

3. Update Accordion Configuration:
   - Add page links to the relevant accordion sections
   - Test navigation and filtering

4. Build and Test:
   - Run: npm run build
   - Test page navigation
   - Verify accordion filtering works correctly

5. Update Delete Page Functionality:
   - Ensure the delete page script (server/src/routes/delete-page.js) is updated to remove the newly created page directories, CSS files, and background images.

${newOrganizationCreated ? `\n6. Organization Management:
   - The new organization "${organization.organization_name}" has been created and is now available in the system.
   - It will appear in organization dropdowns after refreshing the organization configuration.
   - The organization has been assigned ID: ${assignedOrganizationId}` : ''}

Note: This is a development tool. Pages need to be manually configured in UI mappings and accordion.
            `;

            res.status(200).json({ 
                message: `Successfully created ${pageDescriptions.length} page files, CSS, and dummy background images for sector "${sector.sector_name}"${newOrganizationCreated ? ` and created new organization "${organization.organization_name}"` : ''}`,
                sector: {
                    id: sector.sector_id,
                    name: sector.sector_name,
                    range: `${sector.page_number_prefix_start}-${sector.page_number_prefix_end}`
                },
                pages: pageConfigs,
                newOrganization: newOrganizationCreated ? {
                    name: organization.organization_name,
                    id: assignedOrganizationId
                } : null,
                instructions: instructions
            });

        } catch (error) {
            console.error('Error in addPagesToExistingSector:', error);
            res.status(500).json({ 
                error: 'Failed to add pages to sector',
                message: error instanceof Error ? error.message : String(error)
            });
        }
    }

    // POST /api/generate-accordion-config-from-text - Text-to-accordion automation
    async generateAccordionConfigFromText(req, res) {
        try {
            console.log("[SectorManagementController] generateAccordionConfigFromText called.");
            const { inputText, sectorId } = req.body;

            if (!inputText) {
                return res.status(400).json({ 
                    error: 'Missing required field',
                    message: 'inputText is required'
                });
            }

            // Simple text parsing logic (can be enhanced)
            const lines = inputText.split('\n').filter(line => line.trim());
            const accordionConfig = {};
            let currentSection = null;
            let optionIdCounter = 1000;

            for (const line of lines) {
                const trimmedLine = line.trim();
                
                if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
                    // Main section
                    const title = trimmedLine.substring(2).trim();
                    const buttonId = `accordion-button-${formatPageNumber(optionIdCounter)}`;
                    
                    currentSection = {
                        title,
                        optionId: optionIdCounter,
                        links: [`${formatPageNumber(optionIdCounter)}-${slugify(title)}.html`],
                        subsections: {},
                        sector: sectorId || 'construction'
                    };
                    
                    accordionConfig[buttonId] = currentSection;
                    optionIdCounter += 100;
                    
                } else if (trimmedLine.startsWith('  - ') || trimmedLine.startsWith('  * ')) {
                    // Subsection
                    if (currentSection) {
                        const title = trimmedLine.substring(4).trim();
                        const buttonId = `accordion-button-${formatPageNumber(optionIdCounter)}`;
                        
                        currentSection.subsections[buttonId] = {
                            title,
                            optionId: optionIdCounter,
                            links: [`${formatPageNumber(optionIdCounter)}-${slugify(title)}.html`],
                            subsections: {},
                            sector: sectorId || 'construction'
                        };
                        
                        optionIdCounter += 10;
                    }
                }
            }

            res.status(200).json({ 
                message: 'Accordion configuration generated successfully',
                config: accordionConfig,
                instructions: `
Generated accordion configuration from text input.
To use this configuration:

1. Copy the generated config object
2. Add it to client/src/common/js/ui/0200-ui-display-mappings.js
3. Update the sectionMappings object with these new sections
4. Create corresponding HTML pages for each link
5. Test the accordion navigation

Note: This is a basic parser. You may need to adjust the configuration manually.
                `
            });

        } catch (error) {
            console.error('Error in generateAccordionConfigFromText:', error);
            res.status(500).json({ 
                error: 'Text parsing failed',
                message: error.message 
            });
        }
    }

    // POST /api/add-organization-to-sector - Add organization to sector
    async addOrganizationToSector(req, res) {
        try {
            console.log("[SectorManagementController] addOrganizationToSector called.");
            console.log("[SectorManagementController] Request body:", JSON.stringify(req.body, null, 2));
            
            const { organizationName, sectorId, isTemplate } = req.body;

            if (!organizationName || !sectorId) {
                return res.status(400).json({ 
                    error: 'Missing required fields',
                    message: 'organizationName and sectorId are required'
                });
            }

            const supabaseClient = initializeSupabase();
            if (!supabaseClient) {
                return res.status(500).json({ 
                    error: 'Database connection not available',
                    message: 'Supabase client not initialized'
                });
            }

            // Verify that the sector exists
            const { data: sector, error: sectorError } = await supabaseClient
                .from('sectors')
                .select('*')
                .eq('sector_id', sectorId)
                .single();

            if (sectorError || !sector) {
                return res.status(404).json({ 
                    error: 'Sector not found',
                    message: `No sector found with ID: ${sectorId}`
                });
            }

            // Check if organization already exists in companies table
            const { data: existingOrg, error: checkError } = await supabaseClient
                .from('companies')
                .select('id, name')
                .eq('name', organizationName)
                .single();

            let organizationId;
            let organizationCreated = false;

            if (existingOrg) {
                // Organization already exists, use it
                organizationId = existingOrg.id;
                console.log(`[SectorManagementController] Organization already exists with ID: ${organizationId}`);
            } else {
                // Create new organization
                console.log(`[SectorManagementController] Creating new organization: ${organizationName}`);
                
                const { data: newOrgData, error: newOrgError } = await supabaseClient
                    .from('companies')
                    .insert([{
                        name: organizationName
                    }])
                    .select();

                if (newOrgError) {
                    console.error('Error creating new organization:', newOrgError);
                    return res.status(500).json({
                        error: 'Database error',
                        message: `Failed to create new organization: ${newOrgError.message}`
                    });
                }
                
                if (!newOrgData || newOrgData.length === 0) {
                    return res.status(500).json({
                        error: 'Database error',
                        message: 'Failed to create new organization: No data returned'
                    });
                }
                
                organizationId = newOrgData[0].id;
                organizationCreated = true;
                console.log(`[SectorManagementController] New organization created with ID: ${organizationId}`);
            }

            // Generate organization configuration update instructions
            const organizationConfigId = `org-${organizationId}-uuid`;
            
            const instructions = `
/* --- ADD ORGANIZATION TO SECTOR INSTRUCTIONS --- */

Organization: ${organizationName}
Sector: ${sector.sector_name} (${sectorId})
Organization ID: ${organizationId}
Organization Config ID: ${organizationConfigId}
${organizationCreated ? 'NEW ORGANIZATION CREATED' : 'EXISTING ORGANIZATION USED'}

IMPLEMENTATION STEPS:

1. Frontend Configuration Updates:

// Add to client/src/common/js/config/00200-organization-config.js
// Add this to the organizations array:
{
    organization_id: '${organizationConfigId}',
    organization_name: '${organizationName}',
    is_active: true,
    is_template: ${isTemplate || false},
    sector_id: '${sectorId}'
},

2. Update UI Display Mappings:
   - Add to client/src/common/js/ui/00200-ui-display-mappings.js
   - Update page mappings to include 'allowedOrganizations' property with '${organizationConfigId}'
   - Ensure pages in sector '${sector.sector_name}' can be accessed by this organization

3. Build and Test:
   - Run: npm run build
   - Test organization switching functionality
   - Verify accordion filtering works correctly for the new organization

4. Additional Steps:
   - The organization is now available in the system
   - It will appear in organization dropdowns after refreshing the organization configuration
   - Pages can be assigned to this organization using the organization ID: ${organizationConfigId}

Note: This is a development tool. Organization needs to be manually configured in frontend configuration files.
            `;

            res.status(200).json({ 
                message: `Successfully ${organizationCreated ? 'created' : 'found'} organization "${organizationName}" and associated it with sector "${sector.sector_name}"`,
                organization: {
                    id: organizationId,
                    configId: organizationConfigId,
                    name: organizationName,
                    isTemplate: isTemplate || false,
                    created: organizationCreated
                },
                sector: {
                    id: sector.sector_id,
                    name: sector.sector_name
                },
                instructions: instructions
            });

        } catch (error) {
            console.error('Error in addOrganizationToSector:', error);
            res.status(500).json({ 
                error: 'Failed to add organization to sector',
                message: error instanceof Error ? error.message : String(error)
            });
        }
    }
}

const sectorManagementController = new SectorManagementController();

// CRUD Routes for sectors
router.get('/sectors', sectorManagementController.getAllSectors.bind(sectorManagementController));
router.post('/sectors', sectorManagementController.createSector.bind(sectorManagementController));
router.put('/sectors/:id', sectorManagementController.updateSector.bind(sectorManagementController));
router.delete('/sectors/:id', sectorManagementController.deleteSector.bind(sectorManagementController));

// Migration and utility routes
router.post('/sectors/migrate', sectorManagementController.applyDatabaseMigration.bind(sectorManagementController));
router.post('/generate-sector-code', sectorManagementController.generateSectorCode.bind(sectorManagementController));
router.post('/generate-accordion-config-from-text', sectorManagementController.generateAccordionConfigFromText.bind(sectorManagementController));

// New route for pages table migration
router.post('/pages/migrate', sectorManagementController.applyPagesTableMigration.bind(sectorManagementController));
router.post('/pages/populate-realistic', sectorManagementController.populateRealisticPages.bind(sectorManagementController));

// New route to get all pages
router.get('/pages', sectorManagementController.getAllPages.bind(sectorManagementController));

// New route to get pages with hierarchy
router.get('/pages/hierarchy', sectorManagementController.getPagesWithHierarchy.bind(sectorManagementController));

// POST /api/add-organization-to-sector - Add organization to sector
router.post('/add-organization-to-sector', sectorManagementController.addOrganizationToSector.bind(sectorManagementController));

export default router;
