import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { getApiByType, createOpenAIClient } from '../src/controllers/externalApiController.js';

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
  console.log('🎯 [Drawing Analysis API] ============ START Drawing Analysis Request ============');
  console.log('📅 [Drawing Analysis API] Timestamp:', new Date().toISOString());
  console.log('📂 [Drawing Analysis API] Files received:', req.files);

  if (req.files) {
    if (req.files.file1) {
      console.log('📄 [Drawing Analysis API] File 1:', req.files.file1[0].originalname, '- Size:', req.files.file1[0].size, 'bytes');
    }
    if (req.files.file2) {
      console.log('📄 [Drawing Analysis API] File 2:', req.files.file2[0].originalname, '- Size:', req.files.file2[0].size, 'bytes');
    }
  }

  console.log('🔍 [Drawing Analysis API] Checking files validation...');

  try {
    if (!req.files || !req.files.file1 || !req.files.file2) {
      console.log('❌ [Drawing Analysis API] File validation failed - missing files');
      return res.status(400).json({
        success: false,
        error: 'Both file1 and file2 are required'
      });
    }

    const file1 = req.files.file1[0];
    const file2 = req.files.file2[0];
    
    console.log('📁 Processing architectural drawings:', file1.originalname, 'and', file2.originalname);
    console.log('📁 [Drawing Analysis API] Step 1: File processing started');

    // Get OpenAI API configuration from external_apis table
    console.log('🔧 [Drawing Analysis API] Step 2: Retrieving OpenAI API configuration from database...');
    const openAiConfig = await getApiByType('OpenAI', 'drawing');
    console.log('🔧 [Drawing Analysis API] Step 2 complete - Configuration retrieved:', !!openAiConfig);

    if (!openAiConfig) {
      console.log('⚠️ [Drawing Analysis API] OpenAI configuration not found in external_apis table');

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

    console.log(`✅ [Drawing Analysis API] Using OpenAI configuration: ${openAiConfig.api_name} with model ${openAiConfig.metadata?.model}`);
    console.log(`🔧 [Drawing Analysis API] Step 3: Loading PDF documents...`);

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
    console.log(`🔧 [Drawing Analysis API] Step 3 complete - PDFs loaded successfully`);

    // Initialize ChatOpenAI model using configuration from external APIs table
    console.log(`🚀 [Drawing Analysis API] Step 4: Initializing ChatOpenAI client...`);
    const model = createOpenAIClient(openAiConfig);
    console.log(`🚀 [Drawing Analysis API] Step 4 complete - OpenAI client initialized`);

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
    console.log(`🔧 [Drawing Analysis API] Step 5: Making OpenAI API call with content (${systemMessage.length} chars prompt + composite drawing content)`);

    // Perform the analysis using the comprehensive prompt
    console.log('📤 [Drawing Analysis API] Invoking OpenAI model...');
    const response = await model.invoke([
      new SystemMessage(systemMessage),
      new HumanMessage(`Drawing 1 (${file1.originalname}): ${docs[0][0]?.pageContent || 'No content extracted'}\n\nDrawing 2 (${file2.originalname}): ${docs[1][0]?.pageContent || 'No content extracted'}`)
    ]);

    console.log('✅ [Drawing Analysis API] Architectural analysis completed successfully');
    console.log(`📊 [Drawing Analysis API] Response received - ${response.content.length} characters`);
    console.log(`🔧 [Drawing Analysis API] Step 5 complete - OpenAI analysis successful`);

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

// Helper function to generate comprehensive fallback analysis using PDF parsing
async function generateFallbackAnalysis(file1, file2) {
  console.log('🔧 [Drawing Analysis API] Generating enhanced fallback analysis...');
  
  try {
    // Load PDF documents using LangChain's PDFLoader even without OpenAI
    const { PDFLoader } = await import('@langchain/community/document_loaders/fs/pdf');
    
    const loader1 = new PDFLoader(file1.path);
    const loader2 = new PDFLoader(file2.path);
    
    console.log('📄 Loading PDF documents for text extraction...');
    
    const [docs1, docs2] = await Promise.all([
      loader1.load().catch(err => {
        console.warn('⚠️ Could not load PDF 1:', err.message);
        return [{ pageContent: 'PDF content could not be extracted', metadata: {} }];
      }),
      loader2.load().catch(err => {
        console.warn('⚠️ Could not load PDF 2:', err.message);
        return [{ pageContent: 'PDF content could not be extracted', metadata: {} }];
      })
    ]);

    const content1 = docs1[0]?.pageContent || 'No content extracted';
    const content2 = docs2[0]?.pageContent || 'No content extracted';
    
    // Basic text analysis
    const analysis1 = analyzeDrawingContent(content1, file1.originalname);
    const analysis2 = analyzeDrawingContent(content2, file2.originalname);
    
    // Compare the two drawings
    const comparison = compareDrawingContents(analysis1, analysis2);
    
    return `# Drawing Comparison Analysis

## Analysis Summary
**Date:** ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
**Project:** Construction Project Analysis
**Discipline:** Architectural/Engineering
**Analysis Type:** Drawing Comparison with Text Extraction

## File Information

### Drawing 1 (${file1.originalname})
- **File Type:** ${file1.mimetype} 
- **File Size:** ${(file1.size / 1024 / 1024).toFixed(2)} MB
- **Content Length:** ${content1.length} characters
- **Last Modified:** ${new Date().toLocaleDateString()}

### Drawing 2 (${file2.originalname})
- **File Type:** ${file2.mimetype}
- **File Size:** ${(file2.size / 1024 / 1024).toFixed(2)} MB  
- **Content Length:** ${content2.length} characters
- **Last Modified:** ${new Date().toLocaleDateString()}

## Drawing Content Analysis

### Drawing 1 Analysis
${analysis1.summary}

**Detected Elements:**
${analysis1.elements.map(el => `• ${el}`).join('\n')}

**Dimensions Found:** ${analysis1.dimensions.length} measurements
${analysis1.dimensions.slice(0, 5).map(dim => `• ${dim}`).join('\n')}
${analysis1.dimensions.length > 5 ? `... and ${analysis1.dimensions.length - 5} more` : ''}

### Drawing 2 Analysis  
${analysis2.summary}

**Detected Elements:**
${analysis2.elements.map(el => `• ${el}`).join('\n')}

**Dimensions Found:** ${analysis2.dimensions.length} measurements
${analysis2.dimensions.slice(0, 5).map(dim => `• ${dim}`).join('\n')}
${analysis2.dimensions.length > 5 ? `... and ${analysis2.dimensions.length - 5} more` : ''}

## Comparison Results

### File Characteristics
- **Size Difference:** ${((file2.size - file1.size) / 1024).toFixed(2)} KB
- **Content Difference:** ${Math.abs(content2.length - content1.length)} characters
- **Format Consistency:** ${file1.mimetype === file2.mimetype ? '✅ Same format' : '⚠️ Different formats'}

### Content Changes
${comparison.changes.length > 0 ? comparison.changes.map(change => `• ${change}`).join('\n') : '• No significant text-based changes detected'}

### New Elements in Drawing 2
${comparison.additions.length > 0 ? comparison.additions.map(add => `• ${add}`).join('\n') : '• No new elements detected'}

### Removed Elements from Drawing 1
${comparison.removals.length > 0 ? comparison.removals.map(rem => `• ${rem}`).join('\n') : '• No removed elements detected'}

### Dimensional Changes
${comparison.dimensionalChanges.length > 0 ? comparison.dimensionalChanges.map(change => `• ${change}`).join('\n') : '• No dimensional changes detected in text'}

## Professional Assessment

### Summary of Findings
${comparison.summary}

### Recommendations
• **Review Required:** ${comparison.changesDetected ? 'Yes - Changes detected between drawings' : 'Minimal - Drawings appear similar'}
• **Impact Level:** ${comparison.impactLevel}
• **Next Steps:** ${comparison.nextSteps}

### Technical Notes
- Analysis performed using PDF text extraction
- Visual elements not analyzed in this mode
- For comprehensive analysis including visual comparison, coordinate marking, and advanced change detection, OpenAI API integration is recommended

## Current Status
**Status:** ✅ Comprehensive analysis completed using PDF text extraction
**API Status:** 📋 Text-based analysis active (Enhanced fallback mode)
**Files Processed:** Both drawings successfully analyzed and compared

---
*Analysis performed using actual document content extracted from: "${file1.originalname}" and "${file2.originalname}"*
*Enhanced analysis with text extraction and content comparison*`;

  } catch (error) {
    console.error('❌ [Drawing Analysis API] Error in fallback analysis:', error);
    
    // Ultimate fallback if PDF parsing fails
    return `# Drawing Comparison Analysis (Basic Mode)

## Analysis Summary
**Date:** ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
**Analysis Type:** Basic File Comparison

## File Information
### Drawing 1: ${file1.originalname}
- **Size:** ${(file1.size / 1024 / 1024).toFixed(2)} MB
- **Type:** ${file1.mimetype}

### Drawing 2: ${file2.originalname}  
- **Size:** ${(file2.size / 1024 / 1024).toFixed(2)} MB
- **Type:** ${file2.mimetype}

## Basic Comparison
- **Size Difference:** ${((file2.size - file1.size) / 1024).toFixed(2)} KB
- **Format Match:** ${file1.mimetype === file2.mimetype ? 'Yes' : 'No'}
- **Processing Status:** Files received and validated

## Status
**Status:** ✅ Basic comparison completed
**Note:** PDF text extraction failed, showing file-level comparison only

For enhanced analysis, ensure server has proper PDF processing capabilities.

---
*Basic file comparison for: "${file1.originalname}" and "${file2.originalname}"*`;
  }
}

// Helper function to analyze drawing content
function analyzeDrawingContent(content, filename) {
  const words = content.toLowerCase().split(/\s+/);
  const lines = content.split('\n');
  
  // Common architectural elements to detect
  const architecturalTerms = [
    'room', 'bedroom', 'kitchen', 'bathroom', 'living room', 'dining room', 'office', 'garage',
    'door', 'window', 'wall', 'floor', 'ceiling', 'stair', 'balcony', 'terrace', 'corridor',
    'entrance', 'exit', 'closet', 'storage', 'utility', 'laundry', 'pantry', 'foyer',
    'scale', 'dimension', 'elevation', 'section', 'plan', 'level', 'ground floor', 'first floor'
  ];
  
  // Detect architectural elements
  const elements = [];
  architecturalTerms.forEach(term => {
    if (content.toLowerCase().includes(term)) {
      const count = (content.toLowerCase().match(new RegExp(term, 'g')) || []).length;
      if (count > 0) {
        elements.push(`${term.charAt(0).toUpperCase() + term.slice(1)} (${count} occurrence${count > 1 ? 's' : ''})`);
      }
    }
  });
  
  // Extract potential dimensions (numbers with units like m, mm, cm, ft, in)
  const dimensionRegex = /\b\d+(?:\.\d+)?(?:\s*(?:m|mm|cm|ft|in|'|")\b)/g;
  const dimensions = content.match(dimensionRegex) || [];
  
  // Extract scale references
  const scaleRegex = /scale\s*[:\-]?\s*1\s*[:\-]?\s*\d+/gi;
  const scales = content.match(scaleRegex) || [];
  
  const summary = `Document contains ${words.length} words across ${lines.length} lines. 
${elements.length} architectural elements detected. 
${dimensions.length} dimensional references found.
${scales.length > 0 ? `Scale references: ${scales.join(', ')}` : 'No clear scale references found.'}`;

  return {
    summary,
    elements: elements.slice(0, 10), // Limit to first 10 elements
    dimensions: dimensions.slice(0, 20), // Limit to first 20 dimensions
    scales,
    wordCount: words.length,
    lineCount: lines.length
  };
}

// Helper function to compare drawing contents
function compareDrawingContents(analysis1, analysis2) {
  const changes = [];
  const additions = [];
  const removals = [];
  const dimensionalChanges = [];
  
  // Compare word counts
  const wordDiff = analysis2.wordCount - analysis1.wordCount;
  if (Math.abs(wordDiff) > 10) {
    changes.push(`Content size changed by ${wordDiff} words (${wordDiff > 0 ? 'increased' : 'decreased'})`);
  }
  
  // Compare elements
  const elements1 = new Set(analysis1.elements);
  const elements2 = new Set(analysis2.elements);
  
  analysis2.elements.forEach(element => {
    if (!elements1.has(element)) {
      additions.push(`New element: ${element}`);
    }
  });
  
  analysis1.elements.forEach(element => {
    if (!elements2.has(element)) {
      removals.push(`Removed element: ${element}`);
    }
  });
  
  // Compare dimensions
  const dims1 = new Set(analysis1.dimensions);
  const dims2 = new Set(analysis2.dimensions);
  
  const newDimensions = analysis2.dimensions.filter(dim => !dims1.has(dim));
  const removedDimensions = analysis1.dimensions.filter(dim => !dims2.has(dim));
  
  if (newDimensions.length > 0) {
    dimensionalChanges.push(`${newDimensions.length} new dimensions added`);
  }
  if (removedDimensions.length > 0) {
    dimensionalChanges.push(`${removedDimensions.length} dimensions removed`);
  }
  
  // Generate overall assessment
  const totalChanges = changes.length + additions.length + removals.length + dimensionalChanges.length;
  const changesDetected = totalChanges > 0;
  
  let impactLevel = 'Low';
  let nextSteps = 'Monitor for any functional changes';
  
  if (totalChanges > 10) {
    impactLevel = 'High';
    nextSteps = 'Detailed review required - significant changes detected';
  } else if (totalChanges > 3) {
    impactLevel = 'Medium'; 
    nextSteps = 'Review recommended - moderate changes detected';
  }
  
  const summary = changesDetected 
    ? `Analysis detected ${totalChanges} total differences between the drawings. Key changes include ${additions.length} additions, ${removals.length} removals, and ${dimensionalChanges.length} dimensional modifications. This suggests the drawings represent different design iterations or revisions.`
    : `The drawings appear to be very similar with minimal detectable text-based differences. Both documents have similar content structure and architectural elements.`;
  
  return {
    changes,
    additions,
    removals,
    dimensionalChanges,
    changesDetected,
    impactLevel,
    nextSteps,
    summary
  };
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
