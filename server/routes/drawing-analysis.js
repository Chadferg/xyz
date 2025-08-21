import express from 'express';
import multer from 'multer';
import { OpenAI } from 'openai';
import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';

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
router.post('/agents/drawing-analysis', upload.fields([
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

// Helper function to extract PDF content
async function extractPDFContent(filePath) {
  try {
    console.log('📄 [PDF Extraction] Starting PDF content extraction for:', filePath);

    // Read the PDF file
    const dataBuffer = fs.readFileSync(filePath);

    // Parse the PDF
    const data = await pdfParse(dataBuffer);

    console.log('📄 [PDF Extraction] Successfully extracted PDF content');
    console.log('📄 [PDF Extraction] Pages:', data.numpages);
    console.log('📄 [PDF Extraction] Content length:', data.text.length);

    // Extract useful information for drawing analysis
    const extractedInfo = {
      pageCount: data.numpages,
      text: data.text,
      info: data.info,
      metadata: data.metadata
    };

    // Format the content for analysis
    let formattedContent = `PDF Drawing Analysis:\n`;
    formattedContent += `- Pages: ${extractedInfo.pageCount}\n`;
    formattedContent += `- Text Content Length: ${extractedInfo.text.length} characters\n`;
    formattedContent += `- Title: ${extractedInfo.info?.Title || 'Not specified'}\n`;
    formattedContent += `- Author: ${extractedInfo.info?.Author || 'Not specified'}\n`;
    formattedContent += `- Subject: ${extractedInfo.info?.Subject || 'Not specified'}\n`;
    formattedContent += `- Creation Date: ${extractedInfo.info?.CreationDate || 'Not specified'}\n`;
    formattedContent += `- Modification Date: ${extractedInfo.info?.ModDate || 'Not specified'}\n\n`;

    // Add first 2000 characters of text content for analysis
    if (extractedInfo.text.length > 0) {
      formattedContent += `Extracted Text Content (first 2000 characters):\n`;
      formattedContent += `---\n`;
      formattedContent += extractedInfo.text.substring(0, 2000);
      if (extractedInfo.text.length > 2000) {
        formattedContent += `\n[... ${extractedInfo.text.length - 2000} more characters ...]`;
      }
      formattedContent += `\n---\n`;
    } else {
      formattedContent += `No text content extracted from PDF.\n`;
    }

    return formattedContent;
  } catch (error) {
    console.error('❌ [PDF Extraction] Error extracting PDF content:', error);
    // Fallback to basic file info if PDF parsing fails
    try {
      const stats = fs.statSync(filePath);
      return `PDF file (parsing failed, using fallback) - Size: ${stats.size} bytes, Modified: ${stats.mtime}. Error: ${error.message}`;
    } catch (fallbackError) {
      console.error('❌ [PDF Extraction] Fallback failed:', fallbackError);
      return 'PDF content extraction failed completely';
    }
  }
}

export default router;
