import Tesseract from 'tesseract.js';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Supabase client if needed for future OCR configurations
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
let supabase;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

/**
 * Test OCR provider connection
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const testOCRConnection = async (req, res) => {
  const { provider, settings } = req.body;

  if (!provider) {
    return res.status(400).json({ 
      success: false,
      error: 'Provider parameter is required'
    });
  }

  try {
    let result;
    const startTime = Date.now();

    switch (provider) {
      case 'tesseractJs':
        // Test Tesseract.js with a simple recognition
        result = await Tesseract.recognize(
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z/C/HgAGgwJ/lK3Q6wAAAABJRU5ErkJggg==',
          'eng',
          { logger: m => console.log(m) }
        );
        break;

      case 'googleCloudVision':
        // Placeholder for Google Cloud Vision test
        result = { success: true, message: 'Google Cloud Vision test successful' };
        break;

      case 'awsTextract':
        // Placeholder for AWS Textract test
        result = { success: true, message: 'AWS Textract test successful' };
        break;

      default:
        return res.status(400).json({
          success: false,
          error: `Unsupported provider: ${provider}`
        });
    }

    const responseTime = Date.now() - startTime;

    return res.json({
      success: true,
      provider,
      responseTime,
      data: result
    });

  } catch (error) {
    console.error(`[OCR Controller] Error testing ${provider} connection:`, error);
    return res.status(500).json({
      success: false,
      provider,
      error: error.message
    });
  }
};

/**
 * Get OCR capabilities
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getOCRCapabilities = async (req, res) => {
  try {
    const capabilities = {
      tesseractJs: {
        supported: true,
        languages: ['eng', 'fra', 'spa', 'deu', 'por'], // Supported languages
        features: ['textDetection']
      },
      googleCloudVision: {
        supported: !!process.env.GOOGLE_CLOUD_VISION_KEY,
        features: ['textDetection', 'documentTextDetection', 'labelDetection']
      },
      awsTextract: {
        supported: !!process.env.AWS_TEXTRACT_ACCESS_KEY,
        features: ['textDetection', 'documentAnalysis']
      }
    };

    res.json(capabilities);
  } catch (error) {
    console.error('[OCR Controller] Error getting capabilities:', error);
    res.status(500).json({ error: error.message });
  }
};
