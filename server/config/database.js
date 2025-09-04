/**
 * Database Configuration
 * Provides database connection pool for PostgreSQL with Supabase support
 */

const { Pool } = require('pg');

// Check for different database environment variable patterns
function getDatabaseConfig() {
  let config;

  // Option 1: Check for DATABASE_URL (preferred)
  if (process.env.DATABASE_URL) {
    console.log('📊 Using DATABASE_URL');
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('supabase') ? { rejectUnauthorized: false } : false
    };
  }

  // Option 2: Check for individual Supabase variables
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    console.log('📊 Using Supabase connection variables');
    return {
      host: 'aws-0-eu-central-1.pooler.supabase.com',
      port: 5432,
      database: 'postgres',
      user: process.env.SUPABASE_ANON_KEY ? 'postgres.mseizswoiwyewsidknta' : 'postgres',
      password: process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY,
      ssl: { rejectUnauthorized: false }
    };
  }

  // Option 3: Manual configuration
  console.log('📊 Using manual database configuration');
  return {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
    database: process.env.DB_NAME || 'construct_ai',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
  };
}

// Create and export connection pool
function createPool(config) {
  const pool = new Pool(config);

  // Handle connection events
  pool.on('connect', (client) => {
    console.log('📊 New database client connected');
  });

  pool.on('error', (err, client) => {
    console.error('📊 Database pool error:', err);
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('📊 Shutting down database connections...');
    pool.end(() => {
      console.log('📊 Database connections closed');
      process.exit(0);
    });
  });

  return pool;
}

// Create pool based on configuration
const dbConfig = getDatabaseConfig();
const pool = createPool(dbConfig);

// Test connection
pool.query('SELECT 1')
  .then(() => {
    console.log('✅ Database connection established successfully');
  })
  .catch((error) => {
    console.warn('⚠️ Database connection test failed:', error.message);
    console.warn('⚠️ Continuing without database - some features will be limited');
    console.warn('⚠️ In production, ensure DATABASE_URL or DB_* environment variables are set');
  });

module.exports = pool;

// Export pool for use in other modules
if (require.main === module) {
  // If run directly, test connection
  pool.query('SELECT NOW()')
    .then((result) => {
      console.log('✅ Database connection test successful:', result.rows[0]);
      pool.end();
    })
    .catch((error) => {
      console.error('❌ Database connection test failed:', error.message);
      pool.end();
      process.exit(1);
    });
}
