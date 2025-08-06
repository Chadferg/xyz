import express from 'express';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

let supabase;
let isSupabaseInitialized = false;

console.log('Supabase URL:', supabaseUrl ? 'Set' : 'Not set');
console.log('Supabase Anon Key:', supabaseAnonKey ? 'Set' : 'Not set');

// Only initialize Supabase if we have credentials and we're not in local mode
if (supabaseUrl && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    isSupabaseInitialized = true;
    console.log('Supabase client initialized successfully');
  } catch (error) {
    console.error('Error initializing Supabase client:', error);
  }
} else {
  console.warn('Supabase URL or Anon Key is missing. Running in local mode.');
}

// Middleware to parse JSON bodies
router.use(express.json());

// Helper function for local storage simulation
const localStore = new Map();

function simulateLocalStorage(operation, selectId, options = null) {
  switch (operation) {
    case 'save':
      localStore.set(selectId, options);
      console.log(`[Local Storage] Saved: ${selectId}`);
      break;
    case 'load':
      const storedOptions = localStore.get(selectId) || [];
      console.log(`[Local Storage] Loaded: ${selectId}`);
      return storedOptions;
    default:
      console.error('[Local Storage] Invalid operation:', operation);
  }
}

// Save customization
router.post('/save-customization', (req, res) => {
  try {
    const { selectId, options } = req.body;
    simulateLocalStorage('save', selectId, options);
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving customization:', error);
    res.status(500).json({ error: 'Failed to save customization' });
  }
});

// Load customization
router.get('/load-customization', (req, res) => {
  try {
    const { selectId } = req.query;
    const options = simulateLocalStorage('load', selectId);
    res.json({ options });
  } catch (error) {
    console.error('Error loading customization:', error);
    res.status(500).json({ error: 'Failed to load customization' });
  }
});

// Check user permission
router.get('/check-permission', (req, res) => {
  // In local mode, always grant permission
  res.json({ hasPermission: true });
});

// Get Supabase configuration
router.get('/get-supabase-config', (req, res) => {
  console.log('Received request for Supabase configuration');
  
  // Always return local mode configuration when running locally
  if (!isSupabaseInitialized) {
    console.log('Running in local mode, providing mock configuration');
    res.json({
      url: 'http://localhost:3000',
      anonKey: 'local-mode',
      mode: 'local'
    });
    return;
  }

  // If we have Supabase initialized, return actual credentials
  res.json({
    url: process.env.SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY
  });
  console.log('Supabase configuration sent successfully');
});

export default router;
