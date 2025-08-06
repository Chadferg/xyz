import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import { spawn, execSync } from 'child_process';

// Load test environment if NODE_ENV is test
dotenv.config({
  path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env'
});

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({ 
    status: 'ok',
    supabase: supabaseConnected ? 'connected' : 'not connected'
  });
});

// Handle CORS preflight
app.options('*', cors());

// Handle errors
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: err.message });
});

// Track Supabase connection status
let supabaseConnected = false;

// Verify Supabase connection
const verifySupabase = async () => {
  try {
    const { data, error } = await supabase.from('a_2700_safety_data').select('id').limit(1);
    if (error) throw error;
    console.log('Supabase connection verified');
    return true;
  } catch (error) {
    console.error('Supabase connection error:', error);
    return false;
  }
};

const port = 3000;

// Start server and verify connection
const startServer = async () => {
  try {
    // Verify Supabase connection first
    try {
      const connected = await verifySupabase();
      supabaseConnected = connected;
      console.log('Supabase connection status:', supabaseConnected ? 'Connected' : 'Not connected');
    } catch (error) {
      console.error('Supabase verification error:', error);
      supabaseConnected = false;
    }

    // Then start server
    const server = app.listen(port, () => {
      console.log(`Test server running on http://localhost:${port}`);
    });

    // Handle server errors
    server.on('error', (error) => {
      console.error('Server error:', error);
    });

    return server;
  } catch (error) {
    console.error('Server startup error:', error);
    process.exit(1);
  }
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Handle file upload without Supabase
app.post('/api/safety/files/upload-only', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      throw new Error('No file uploaded');
    }
    console.log('File received:', req.file);
    console.log('Form data:', req.body);
    res.json({
      success: true,
      file: {
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// File upload endpoint
app.post('/api/safety/files/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      throw new Error('No file uploaded');
    }

    console.log('File received:', req.file);
    console.log('Form data:', req.body);

    console.log('Inserting into a_2700_safety_data...');
    
    if (!supabaseConnected) {
      throw new Error('Supabase connection not available');
    }

    // Insert into a_2700_safety_data
    const { data: safetyData, error: safetyError } = await supabase
      .from('a_2700_safety_data')
      .insert([
        {
          filename: req.file.filename,
          originalname: req.file.originalname,
          filetype: req.body.fileType,
          companyid: 1, // Using test IDs
          projectid: 1,
          contractid: 1,
          contracttypeid: 1,
          mimetype: req.file.mimetype,
          filesize: req.file.size,
          filepath: req.file.path,
          uploaddate: new Date().toISOString(),
          userrole: '2700_safety_user'
        }
      ])
      .select()
      .single();

    if (safetyError) {
      console.error('Supabase safety data error:', safetyError);
      throw safetyError;
    }

    console.log('Successfully inserted into a_2700_safety_data:', safetyData);

    res.json({
      success: true,
      file: {
        id: safetyData.id,
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Llama process endpoint
app.post('/api/llama/process', upload.single('file'), (req, res) => {
  console.log('Processing file with Llama:', req.file);
  const jobId = Date.now().toString();
  
  // Use the Python script to process the PDF
  const pythonProcess = spawn('python3', [
    path.join(__dirname, 'utils/pdf-processing/python/extract_text.py'),
    req.file.path
  ]);

  let result = '';
  let error = '';

  pythonProcess.stdout.on('data', (data) => {
    result += data.toString();
  });

  pythonProcess.stderr.on('data', (data) => {
    error += data.toString();
  });

  pythonProcess.on('close', (code) => {
    if (code !== 0) {
      console.error('Python process error:', error);
      return res.status(500).json({ error: 'PDF processing failed' });
    }

    try {
      // Store the result for later retrieval
      const parsedResult = JSON.parse(result);
      process.llamaResults = process.llamaResults || {};
      process.llamaResults[jobId] = parsedResult;
      
      res.json({
        id: jobId,
        status: 'processing'
      });
    } catch (err) {
      console.error('Error parsing Python output:', err);
      res.status(500).json({ error: 'Invalid parser output' });
    }
  });
});

// Llama results endpoint
app.get('/api/llama/results/:jobId', (req, res) => {
  console.log('Getting results for job:', req.params.jobId);
  
  const result = process.llamaResults && process.llamaResults[req.params.jobId];
  if (!result) {
    return res.status(404).json({ error: 'Results not found' });
  }

  // Generate random embeddings for now since we're not doing actual embedding generation
  const embeddings = Array(1536).fill(0).map(() => Math.random());

  res.json({
    content: result.text || '',
    embeddings: embeddings
  });
});

// Flowise upsert endpoint
app.post('/api/flowise/upsert', async (req, res) => {
  try {
    console.log('Upserting to vector store:', req.body);

    console.log('Inserting into a_2700_safety_vector...');
    
    if (!supabaseConnected) {
      throw new Error('Supabase connection not available');
    }

    // Insert into a_2700_safety_vector
    const { data: vectorData, error: vectorError } = await supabase
      .from('a_2700_safety_vector')
      .insert([
        {
          content: req.body.content,
          safetydataid: req.body.metadata.safetydataid,
          companyid: req.body.metadata.companyid,
          projectid: req.body.metadata.projectid,
          contractid: req.body.metadata.contractid,
          contracttypeid: req.body.metadata.contracttypeid,
          embedding: req.body.embeddings,
          userrole: '2700_safety_user'
        }
      ])
      .select();

    if (vectorError) {
      console.error('Supabase vector error:', vectorError);
      throw vectorError;
    }

    console.log('Successfully inserted into a_2700_safety_vector:', vectorData);

    res.json({
      success: true,
      numAdded: 1
    });
  } catch (error) {
    console.error('Vector store error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start server after all routes are defined
startServer().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
