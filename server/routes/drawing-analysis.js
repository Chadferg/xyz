import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Drawing analysis endpoint
router.post('/agents/drawing-analysis', upload.fields([
  { name: 'file1', maxCount: 1 },
  { name: 'file2', maxCount: 1 }
]), async (req, res) => {
  console.log('🎯 [Drawing Analysis API] Received architectural drawing analysis request');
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
    
    console.log('📁 Processing architectural drawings:', file1.originalname, 'and', file2.originalname);

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      console.log('⚠️ [Drawing Analysis API] OpenAI API key not configured');
      
      const fallbackAnalysis = generateFallbackAnalysis(file1, file2);
      
      // Clean up uploaded files
      cleanupFiles([file1.path, file2.path]);

      return res.json({
        success: true,
        analysis: fallbackAnalysis,
        fileInfo: {
          file1: { name: file1.originalname, size: file1.size, type: file1.mimetype },
          file2: { name: file2.originalname, size: file2.size, type: file2.mimetype }
        }
      });
    }

    // Load PDF documents using LangChain's PDFLoader
    console.log('📄 Loading PDF documents using LangChain PDFLoader...');
    
    const loader1 = new PDFLoader(file1.path);
    const loader2 = new PDFLoader(file2.path);
    
    const docs = await Promise.all([
      loader1.load(),
      loader2.load()
    ]);

    console.log('✅ Successfully loaded PDF documents');
    console.log(`📄 Drawing 1 content length: ${docs[0][0]?.pageContent?.length || 0} characters`);
    console.log(`📄 Drawing 2 content length: ${docs[1][0]?.pageContent?.length || 0} characters`);

    // Initialize ChatOpenAI model
    const model = new ChatOpenAI({ 
      modelName: "gpt-4o",
      temperature: 0.2,
      openAIApiKey: process.env.OPENAI_API_KEY
    });

    // Comprehensive architectural analysis system message with complete user requirements
    const systemMessage = `Analyse two architectural drawings by extracting detailed architectural information and then comparing the differences between them.

Additional details:
• For each drawing (Drawing 1 and Drawing 2), include:
  - The scale indicated on the drawing.
  - A list of all rooms, organized in alphabetical order with their corresponding sizes.
  - A detailed description of doors and windows, including their positions and dimensions.
  - Identification of the main components present in the drawing.
• After analysing each drawing individually, compare them by:
  - Naming the differences between the two drawings.
  - Identifying if any doors or fittings have been moved, added, or omitted between the drawings and providing their locations.
  - Noting all places that are marked as on hold.
  - Specifying which rooms have changed, listing any newly added rooms and stating what additional elements (if any) have been included in one drawing and not in the other.
  - Documenting any changes to the parking lot area, including alterations or additions to structures within the parking lot.
  - Observing differences in door movements and indicating if any door swings change between the drawings, with a note of the affected room.
  - Highlighting any line changes in the drawings and identifying any unlabelled objects that appear in one drawing but not in the other, along with explanations of where the changes occur.
• Include a section for reasoning where each detailed observation is explained before arriving at overall conclusions, ensuring that the reasoning and analyses are presented step by step.
• Conclude with a final conclusion that summarizes all findings.

Steps:
1. Analyze Drawing 1:
   - Record the scale.
   - Extract and list rooms in alphabetical order with their sizes.
   - Identify and detail all doors and windows (including positions and dimensions).
   - Note all main components in the drawing.
2. Analyze Drawing 2:
   - Record the scale.
   - Extract and list rooms in alphabetical order with their sizes.
   - Identify and detail all doors and windows (including positions and dimensions).
   - Note all main components in the drawing.
3. Compare the two drawings:
   - List the differences between both drawings.
   - Identify any movement, addition, or omission of doors or fittings along with their locations.
   - Note all spots that are on hold.
   - Identify room changes: specify which rooms have changed, add any new room specifics, and include additional elements.
   - Document changes in the parking lot including structures.
   - Compare door movement patterns (door swings) and note any differences along with the affected room.
   - Identify and note any line changes and any unlabelled objects present in one drawing but missing in the other.
4. Provide a detailed reasoning section that outlines how each observation was reached.
5. Present a final conclusion that summarizes all key differences and findings.

Output Format:
• The output should be structured in a clear, ordered written format.
• Use descriptive headings and bullet points or numbered lists to separate sections.
• Begin with a detailed reasoning step-by-step of the observations followed by the final conclusion at the end.
• Ensure that the final conclusion appears last.
• Use clear and concise language.

Examples:
Example Start:
---------------
Task Input: [Architectural Drawing 1 details: scale [1:100], rooms: [Bedroom: 12m², Kitchen: 10m², Living Room: 20m²]; door location: [Living Room – door at north wall, 0.9m x 2m]; window location: [Bedroom – window on west wall, 1.2m x 1.5m]; main components: [staircase, fireplace]. 
Architectural Drawing 2 details: [Scale, room list, doors, windows, components similar but with modifications such as an added office room, repositioned door, removed window, etc.]
---------------
Expected Output:
• Analysis for Drawing 1 with all listed features.
• Analysis for Drawing 2 with all listed features.
• Comparison listing differences such as repositioned or added elements.
• Step-by-step reasoning outlining how the differences were determined.
• Final conclusion at the end summarizing all differences and key observations.
Example End.

Notes:
• Ensure each section (reasoning and conclusion) is clearly marked and that the reasoning appears at the beginning of the analysis while the final conclusion appears only at the very end.
• Use placeholders like [example data] where necessary to indicate expected detailed numerical or descriptive information.
• Avoid placing any final conclusion before the reasoning section is complete.

CRITICAL: You MUST start your response with detailed reasoning that explains your step-by-step observations, and you MUST end your response with a final conclusion that summarizes all findings. The reasoning section must come first, followed by the analyses and comparisons, with the final conclusion appearing only at the very end.`;

    console.log('🤖 Sending architectural drawings to ChatOpenAI for analysis...');

    // Perform the analysis using the comprehensive prompt
    const response = await model.invoke([
      new SystemMessage(systemMessage),
      new HumanMessage(`Drawing 1 (${file1.originalname}): ${docs[0][0]?.pageContent || 'No content extracted'}\n\nDrawing 2 (${file2.originalname}): ${docs[1][0]?.pageContent || 'No content extracted'}`)
    ]);

    console.log('✅ [Drawing Analysis API] Architectural analysis completed successfully');

    // Clean up uploaded files
    cleanupFiles([file1.path, file2.path]);

    res.json({
      success: true,
      analysis: response.content,
      fileInfo: {
        file1: {
          name: file1.originalname,
          size: file1.size,
          type: file1.mimetype,
          contentLength: docs[0][0]?.pageContent?.length || 0
        },
        file2: {
          name: file2.originalname,
          size: file2.size,
          type: file2.mimetype,
          contentLength: docs[1][0]?.pageContent?.length || 0
        }
      }
    });

  } catch (error) {
    console.error('❌ [Drawing Analysis API] Error:', error);
    
    // Clean up files if they exist
    if (req.files?.file1?.[0]?.path || req.files?.file2?.[0]?.path) {
      cleanupFiles([
        req.files?.file1?.[0]?.path,
        req.files?.file2?.[0]?.path
      ].filter(Boolean));
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Architectural drawing analysis failed',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Helper function to generate fallback analysis when OpenAI is not configured
function generateFallbackAnalysis(file1, file2) {
  return `# Architectural Drawing Comparison Analysis (Fallback Mode)

## Analysis Summary
**Date:** ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
**Analysis Type:** Architectural Drawing Comparison (Fallback Mode - OpenAI not configured)

## File Information
### Drawing 1 (Original)
- **Filename:** ${file1.originalname}
- **File Type:** ${file1.mimetype}
- **File Size:** ${(file1.size / 1024 / 1024).toFixed(2)} MB

### Drawing 2 (Revised)
- **Filename:** ${file2.originalname}
- **File Type:** ${file2.mimetype}
- **File Size:** ${(file2.size / 1024 / 1024).toFixed(2)} MB

## File Comparison Analysis
### Basic File Characteristics
- **Size Difference:** ${((file2.size - file1.size) / 1024).toFixed(2)} KB
- **Format Consistency:** ${file1.mimetype === file2.mimetype ? '✅ Same format' : '⚠️ Different formats'}

## Limitations
⚠️ **Comprehensive Architectural Analysis Not Available**

This analysis is limited to file metadata only. To enable comprehensive architectural drawing comparison including:

### Advanced Analysis Features (Requires OpenAI API):
- **Scale Detection:** Identifying drawing scales and measurement units
- **Room Analysis:** Complete room inventories with sizes and alphabetical organization
- **Door & Window Analysis:** Detailed positioning, dimensions, and swing directions
- **Component Identification:** Stairs, fixtures, structural elements, parking areas
- **Change Detection:** Additions, deletions, modifications between drawing versions
- **Technical Annotations:** Dimensions, labels, technical specifications
- **Professional Assessment:** Construction impact analysis and recommendations

### Next Steps Required:
1. ❌ Configure OpenAI API key in environment variables
2. 🔄 Enable LangChain PDFLoader integration for content extraction
3. 📋 Implement comprehensive architectural analysis workflow

## Current Status
**Status:** ⚠️ Limited analysis completed  
**API Status:** ❌ OpenAI API not configured  
**Recommendation:** Configure OpenAI API key for full architectural analysis capabilities

---
*Basic file comparison completed for architectural drawings: "${file1.originalname}" and "${file2.originalname}"*
*For comprehensive architectural analysis, OpenAI integration is required.*`;
}

// Helper function to clean up temporary files
function cleanupFiles(filePaths) {
  filePaths.forEach(filePath => {
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log(`🧹 Cleaned up file: ${filePath}`);
      } catch (error) {
        console.warn(`⚠️ Could not clean up file ${filePath}:`, error.message);
      }
    }
  });
}

export default router;
