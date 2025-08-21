import express from 'express';
import multer from 'multer';
import { OpenAI } from 'openai';
import fs from 'fs';
import path from 'path';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Drawing analysis endpoint
router.post('/api/agents/drawing-analysis', upload.fields([
  { name: 'file1', maxCount: 1 },
  { name: 'file2', maxCount: 1 }
]), async (req, res) => {
  console.log('📄 [Drawing Analysis API] Received drawing analysis request');
  console.log('Files received:', req.files);

  try {
    if (!req.files || !req.files.file1 || !req.files.file2) {
      return res.status(400).json({
        success: false,
        error: 'Both file1 and file2 are required'
      });
    }

    const file1 = req.files.file1[0];
    const file2 = req.files.file2[0];
    
    console.log('📁 Processing files:', file1.originalname, 'and', file2.originalname);

    // Extract file information
    const file1Info = {
      name: file1.originalname,
      size: file1.size,
      type: file1.mimetype,
      path: file1.path
    };

    const file2Info = {
      name: file2.originalname,
      size: file2.size,
      type: file2.mimetype,
      path: file2.path
    };

    // For PDFs, we can extract text content
    // For DWGs, we'll analyze based on file characteristics and metadata
    let file1Content = '';
    let file2Content = '';

    if (file1.mimetype === 'application/pdf') {
      file1Content = await extractPDFContent(file1.path);
    } else {
      file1Content = `DWG file: ${file1.originalname}, Size: ${file1.size} bytes`;
    }

    if (file2.mimetype === 'application/pdf') {
      file2Content = await extractPDFContent(file2.path);
    } else {
      file2Content = `DWG file: ${file2.originalname}, Size: ${file2.size} bytes`;
    }

    // Send to OpenAI for analysis
    const analysisPrompt = `
You are a construction industry expert analyzing two technical drawings for comparison. Please provide a detailed analysis comparing these two drawings.

Drawing 1 (${file1Info.name}):
${file1Content}

Drawing 2 (${file2Info.name}):
${file2Content}

Please provide a comprehensive analysis including:
1. File characteristics comparison
2. Any textual content differences (if extractable)
3. Potential structural or design changes indicated
4. Professional recommendations for construction/engineering perspective
5. Risk assessment of any changes identified

Format your response as a professional technical report suitable for construction project management.
`;

    console.log('🤖 Sending analysis request to OpenAI...');
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an expert construction engineer and quantity surveyor specializing in technical drawing analysis and comparison."
        },
        {
          role: "user",
          content: analysisPrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    });

    const analysis = completion.choices[0].message.content;

    console.log('✅ [Drawing Analysis API] OpenAI analysis completed');

    // Clean up uploaded files
    fs.unlinkSync(file1.path);
    fs.unlinkSync(file2.path);

    res.json({
      success: true,
      analysis: analysis,
      fileInfo: {
        file1: file1Info,
        file2: file2Info
      }
    });

  } catch (error) {
    console.error('❌ [Drawing Analysis API] Error:', error);
    
    // Clean up files if they exist
    try {
      if (req.files?.file1?.[0]?.path) fs.unlinkSync(req.files.file1[0].path);
      if (req.files?.file2?.[0]?.path) fs.unlinkSync(req.files.file2[0].path);
    } catch (cleanupError) {
      console.error('File cleanup error:', cleanupError);
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Drawing analysis failed'
    });
  }
});

// Helper function to extract PDF content (simplified)
async function extractPDFContent(filePath) {
  try {
    // For now, return file stats and basic info
    // In a full implementation, you'd use pdf-parse or similar library
    const stats = fs.statSync(filePath);
    return `PDF file analyzed - Size: ${stats.size} bytes, Modified: ${stats.mtime}`;
  } catch (error) {
    console.error('PDF extraction error:', error);
    return 'PDF content extraction failed';
  }
}

export default router;
