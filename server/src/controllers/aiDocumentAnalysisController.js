import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import Tesseract from 'tesseract.js';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
let supabase;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

// Initialize OpenAI client with proper validation
let openai;
if (process.env.OPENAI_API_KEY &&
    process.env.OPENAI_API_KEY !== 'your-actual-openai-api-key-here' &&
    !process.env.OPENAI_API_KEY.includes('your-actual')) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  console.log('[AI Document Analysis] OpenAI client initialized');
} else {
  console.log('[AI Document Analysis] OpenAI API key not configured or using placeholder - LLM analysis disabled');
  console.log('[AI Document Analysis] To enable LLM features, add OPENAI_API_KEY to your .env file');
}

/**
 * Load active entities from database
 * @returns {Promise<Object|null>} Active entities or null
 */
async function loadActiveEntities() {
  if (!supabase) return null;
  
  try {
    const { data, error } = await supabase
      .from('a_0900_active_entities')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.log('[AI Document Analysis] No active entities found:', error.message);
      return null;
    }

    console.log('[AI Document Analysis] Active entities loaded:', data);
    return data;
  } catch (error) {
    console.error('[AI Document Analysis] Error loading active entities:', error);
    return null;
  }
}

/**
 * Load organization and project options for matching
 * @returns {Promise<Object>} Organization and project options
 */
async function loadDropdownOptions() {
  if (!supabase) return { organizations: [], projects: [], projectPhases: [] };
  
  try {
    const [orgResult, projectResult, projectPhaseResult] = await Promise.all([
      supabase.from('organizations').select('id, name'),
      supabase.from('projects').select('id, name'),
      supabase.from('project_phases').select('id, name').eq('is_active', true)
    ]);

    return {
      organizations: orgResult.data || [],
      projects: projectResult.data || [],
      projectPhases: projectPhaseResult.data || []
    };
  } catch (error) {
    console.error('[AI Document Analysis] Error loading dropdown options:', error);
    return { organizations: [], projects: [], projectPhases: [] };
  }
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept common document types
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'), false);
    }
  }
});

/**
 * Analyze document using AI/OCR
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const analyzeDocument = async (req, res) => {
  try {
    console.log('[AI Document Analysis] Starting document analysis');
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file provided'
      });
    }

    const file = req.file;
    const options = req.body.options ? JSON.parse(req.body.options) : {};
    
    console.log('[AI Document Analysis] Processing file:', file.originalname, 'Type:', file.mimetype);

    // Load active entities and dropdown options for enhanced analysis
    console.log('[AI Document Analysis] Loading active entities and dropdown options...');
    let activeEntities = null;
    let dropdownOptions = { organizations: [], projects: [] };
    
    try {
      activeEntities = await loadActiveEntities();
      console.log('[AI Document Analysis] Active entities loaded:', activeEntities);
    } catch (error) {
      console.error('[AI Document Analysis] Error loading active entities:', error);
    }
    
    try {
      dropdownOptions = await loadDropdownOptions();
      console.log('[AI Document Analysis] Dropdown options loaded - Organizations:', dropdownOptions.organizations.length, 'Projects:', dropdownOptions.projects.length, 'Project Phases:', dropdownOptions.projectPhases.length);
    } catch (error) {
      console.error('[AI Document Analysis] Error loading dropdown options:', error);
    }

    // Initialize analysis result with active entities if available
    let analysisResult = {
      organization: { 
        id: activeEntities?.organisation_id || null, 
        name: activeEntities?.organisation_id ? 
          dropdownOptions.organizations.find(org => org.id === activeEntities.organisation_id)?.name || null : null,
        confidence: activeEntities?.organisation_id ? 0.9 : 0 
      },
      project: { 
        id: activeEntities?.project_id || null, 
        name: activeEntities?.project_id ? 
          dropdownOptions.projects.find(proj => proj.id === activeEntities.project_id)?.name || null : null,
        confidence: activeEntities?.project_id ? 0.9 : 0 
      },
      documentType: {
        value: inferDocumentTypeFromFile(file),
        confidence: 0.5,
        suggestions: []
      },
      summary: `Document analysis for: ${file.originalname}`,
      entities: [],
      metadata: {
        title: extractTitleFromFilename(file.originalname),
        description: generateIntelligentDescription('', inferDocumentTypeFromFile(file)), // Generate basic description
        tags: [],
        projectPhase: activeEntities?.project_phase_id || null,
        projectPhaseName: activeEntities?.project_phase_id ? 
          dropdownOptions.projectPhases.find(phase => phase.id === activeEntities.project_phase_id)?.name || null : null,
        documentNumber: null
      },
      confidence: activeEntities ? 0.8 : 0.5, // Higher confidence if we have active entities
      activeEntitiesUsed: !!activeEntities
    };

    // Perform OCR if it's an image file
    if (file.mimetype.startsWith('image/')) {
      try {
        console.log('[AI Document Analysis] Performing OCR on image');
        const ocrResult = await performOCR(file.buffer);
        
        if (ocrResult.text) {
          // Enhance analysis with OCR text
          analysisResult = await enhanceAnalysisWithText(analysisResult, ocrResult.text, file, dropdownOptions);
          analysisResult.ocrText = ocrResult.text;
          analysisResult.confidence = Math.min(ocrResult.confidence || 0.7, 0.9);
          
          // Generate intelligent title and description from OCR text
          analysisResult.metadata.title = generateIntelligentTitle(ocrResult.text, file.originalname);
          
          // Use OpenAI LLM for intelligent description if available
          if (openai) {
            try {
              const llmDescription = await generateLLMDescription(ocrResult.text, analysisResult.documentType.value, file.originalname);
              analysisResult.metadata.description = llmDescription;
              analysisResult.llmEnhanced = true;
            } catch (llmError) {
              console.error('[AI Document Analysis] LLM description generation failed:', llmError);
              analysisResult.metadata.description = generateIntelligentDescription(ocrResult.text, analysisResult.documentType.value);
            }
          } else {
            analysisResult.metadata.description = generateIntelligentDescription(ocrResult.text, analysisResult.documentType.value);
          }
        }
      } catch (ocrError) {
        console.error('[AI Document Analysis] OCR failed:', ocrError);
        // Continue with basic analysis even if OCR fails
      }
    }

    // Try to integrate with Flowise for advanced AI analysis if available
    if (process.env.FLOWISE_URL && process.env.FLOWISE_API_KEY) {
      try {
        const flowiseResult = await performFlowiseAnalysis(analysisResult, file);
        if (flowiseResult) {
          analysisResult = { ...analysisResult, ...flowiseResult };
          analysisResult.confidence = Math.max(analysisResult.confidence, 0.8);
        }
      } catch (flowiseError) {
        console.error('[AI Document Analysis] Flowise analysis failed:', flowiseError);
        // Continue with OCR/basic analysis
      }
    }

    // Apply business rules and enhancements
    analysisResult = applyBusinessRules(analysisResult, file);

    console.log('[AI Document Analysis] Analysis complete with results:', {
      organizationId: analysisResult.organization.id,
      organizationName: analysisResult.organization.name,
      projectId: analysisResult.project.id,
      projectName: analysisResult.project.name,
      documentType: analysisResult.documentType.value,
      activeEntitiesUsed: analysisResult.activeEntitiesUsed
    });

    res.json({
      success: true,
      ...analysisResult,
      metadata: {
        ...analysisResult.metadata,
        projectPhaseName: analysisResult.metadata.projectPhaseName
      }
    });

  } catch (error) {
    console.error('[AI Document Analysis] Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Perform OCR on image buffer
 * @param {Buffer} imageBuffer - Image buffer
 * @returns {Promise<Object>} OCR result
 */
async function performOCR(imageBuffer) {
  const result = await Tesseract.recognize(imageBuffer, 'eng', {
    logger: m => console.log('[OCR]', m)
  });
  
  return {
    text: result.data.text,
    confidence: result.data.confidence / 100 // Convert to 0-1 scale
  };
}

/**
 * Enhance analysis with extracted text
 * @param {Object} analysis - Current analysis
 * @param {string} text - Extracted text
 * @param {Object} file - File object
 * @param {Object} dropdownOptions - Available organizations and projects
 * @returns {Object} Enhanced analysis
 */
async function enhanceAnalysisWithText(analysis, text, file, dropdownOptions = { organizations: [], projects: [] }) {
  const enhanced = { ...analysis };
  
  // Extract entities from text
  enhanced.entities = extractEntitiesFromText(text);
  
  // Try to detect organization names
  const orgMatches = text.match(/(?:company|corp|corporation|ltd|limited|inc|incorporated|llc|pty)\s*[:\-]?\s*([^\n\r]{1,50})/gi);
  if (orgMatches && orgMatches.length > 0) {
    enhanced.organization.name = orgMatches[0].trim();
    enhanced.organization.confidence = 0.6;
  }
  
  // Try to detect project references
  const projectMatches = text.match(/(?:project|job|contract)\s*[:\-#]?\s*([A-Z0-9\-]{3,20})/gi);
  if (projectMatches && projectMatches.length > 0) {
    enhanced.project.name = projectMatches[0].trim();
    enhanced.project.confidence = 0.6;
  }
  
  // Try to detect document numbers
  const docNumberMatches = text.match(/(?:doc|document|ref|reference)\s*[:\-#]?\s*([A-Z0-9\-]{3,20})/gi);
  if (docNumberMatches && docNumberMatches.length > 0) {
    enhanced.metadata.documentNumber = docNumberMatches[0].trim();
  }
  
  // Improve document type detection based on content
  enhanced.documentType = improveDocumentTypeDetection(enhanced.documentType, text);
  
  // Generate summary from text
  enhanced.summary = generateSummaryFromText(text, file.originalname);
  
  return enhanced;
}

/**
 * Perform Flowise AI analysis
 * @param {Object} currentAnalysis - Current analysis
 * @param {Object} file - File object
 * @returns {Promise<Object>} Flowise analysis result
 */
async function performFlowiseAnalysis(currentAnalysis, file) {
  try {
    const flowiseData = {
      question: `Analyze this document: ${file.originalname}. Extract metadata, classify document type, and identify key entities. Current analysis: ${JSON.stringify(currentAnalysis)}`
    };

    const response = await fetch(
      `${process.env.FLOWISE_URL}/api/v1/prediction/${process.env.FLOW_ID}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.FLOWISE_API_KEY}`,
        },
        body: JSON.stringify(flowiseData),
      }
    );

    if (response.ok) {
      const result = await response.json();
      // Parse Flowise response and enhance analysis
      return parseFlowiseResponse(result);
    }
  } catch (error) {
    console.error('[AI Document Analysis] Flowise error:', error);
  }
  
  return null;
}

/**
 * Parse Flowise response
 * @param {Object} flowiseResult - Flowise response
 * @returns {Object} Parsed analysis enhancement
 */
function parseFlowiseResponse(flowiseResult) {
  // This would need to be customized based on your Flowise flow output format
  return {
    // Enhanced confidence if Flowise provided good results
    confidence: 0.8,
    // Additional metadata or corrections from AI
    aiEnhanced: true
  };
}

/**
 * Extract entities from text
 * @param {string} text - Text to analyze
 * @returns {Array} Extracted entities
 */
function extractEntitiesFromText(text) {
  const entities = [];
  
  // Extract dates
  const dateMatches = text.match(/\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/g);
  if (dateMatches) {
    entities.push(...dateMatches.map(date => ({ type: 'date', value: date })));
  }
  
  // Extract amounts/currency
  const amountMatches = text.match(/[\$£€]\s*[\d,]+\.?\d*/g);
  if (amountMatches) {
    entities.push(...amountMatches.map(amount => ({ type: 'amount', value: amount })));
  }
  
  // Extract email addresses
  const emailMatches = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g);
  if (emailMatches) {
    entities.push(...emailMatches.map(email => ({ type: 'email', value: email })));
  }
  
  return entities;
}

/**
 * Improve document type detection based on content
 * @param {Object} currentType - Current document type
 * @param {string} text - Document text
 * @returns {Object} Improved document type
 */
function improveDocumentTypeDetection(currentType, text) {
  const textLower = text.toLowerCase();
  
  // Contract-related keywords
  if (textLower.includes('contract') || textLower.includes('agreement') || textLower.includes('terms and conditions')) {
    return { ...currentType, value: 'Contract Agreement', confidence: 0.8 };
  }
  
  // Invoice-related keywords
  if (textLower.includes('invoice') || textLower.includes('bill') || textLower.includes('payment due')) {
    return { ...currentType, value: 'Invoice', confidence: 0.8 };
  }
  
  // Correspondence keywords
  if (textLower.includes('dear') || textLower.includes('sincerely') || textLower.includes('regards')) {
    return { ...currentType, value: 'Correspondence', confidence: 0.7 };
  }
  
  // Meeting minutes keywords
  if (textLower.includes('minutes') || textLower.includes('meeting') || textLower.includes('attendees')) {
    return { ...currentType, value: 'Minutes of Meeting', confidence: 0.8 };
  }
  
  return currentType;
}

/**
 * Generate summary from text using LLM-style analysis
 * @param {string} text - Document text
 * @param {string} filename - Original filename
 * @returns {string} Generated summary
 */
function generateSummaryFromText(text, filename) {
  if (!text || text.trim().length < 10) {
    return `Document: ${filename}`;
  }
  
  // Clean and normalize text
  const cleanText = text.replace(/\s+/g, ' ').trim();
  
  // Extract key sentences (first few sentences that contain meaningful content)
  const sentences = cleanText.split(/[.!?]+/).filter(s => s.trim().length > 20);
  
  if (sentences.length > 0) {
    // Take first 2-3 meaningful sentences
    const keySentences = sentences.slice(0, 3).join('. ').trim();
    
    if (keySentences.length > 300) {
      return keySentences.substring(0, 300) + '...';
    }
    
    return keySentences + (keySentences.endsWith('.') ? '' : '.');
  }
  
  // Fallback to first 50 words
  const words = cleanText.split(/\s+/).slice(0, 50);
  const summary = words.join(' ');
  
  if (summary.length > 200) {
    return summary.substring(0, 200) + '...';
  }
  
  return summary || `Document: ${filename}`;
}

/**
 * Generate intelligent title from text and filename
 * @param {string} text - Document text
 * @param {string} filename - Original filename
 * @returns {string} Generated title
 */
function generateIntelligentTitle(text, filename) {
  // Start with cleaned filename
  let title = extractTitleFromFilename(filename);
  
  if (!text || text.trim().length < 10) {
    return title;
  }
  
  const cleanText = text.replace(/\s+/g, ' ').trim();
  
  // Look for title patterns in the text
  const titlePatterns = [
    // Look for lines that might be titles (short, capitalized, at beginning)
    /^([A-Z][A-Za-z\s]{5,50})$/m,
    // Look for "Subject:" or "Re:" patterns
    /(?:Subject|Re|Title):\s*([A-Za-z\s]{5,80})/i,
    // Look for document headers
    /^([A-Z\s]{10,60})$/m
  ];
  
  for (const pattern of titlePatterns) {
    const match = cleanText.match(pattern);
    if (match && match[1]) {
      const extractedTitle = match[1].trim();
      // Validate it's a reasonable title
      if (extractedTitle.length > 5 && extractedTitle.length < 80 && 
          !extractedTitle.includes('\n') && 
          extractedTitle.split(' ').length > 1) {
        return extractedTitle;
      }
    }
  }
  
  // If no good title found in text, enhance the filename-based title
  return title;
}

/**
 * Generate intelligent description from text
 * @param {string} text - Document text
 * @param {string} documentType - Document type
 * @returns {string} Generated description
 */
function generateIntelligentDescription(text, documentType) {
  if (!text || text.trim().length < 20) {
    return `${documentType} document requiring review and processing.`;
  }
  
  const cleanText = text.replace(/\s+/g, ' ').trim();
  
  // Extract key information based on document type
  let description = '';
  
  if (documentType.toLowerCase().includes('contract')) {
    description = extractContractDescription(cleanText);
  } else if (documentType.toLowerCase().includes('correspondence')) {
    description = extractCorrespondenceDescription(cleanText);
  } else if (documentType.toLowerCase().includes('invoice')) {
    description = extractInvoiceDescription(cleanText);
  } else if (documentType.toLowerCase().includes('meeting')) {
    description = extractMeetingDescription(cleanText);
  } else {
    description = extractGenericDescription(cleanText);
  }
  
  // Ensure description is reasonable length
  if (description.length > 500) {
    description = description.substring(0, 500) + '...';
  }
  
  return description || `${documentType} document containing relevant project information.`;
}

function extractContractDescription(text) {
  // Look for contract-specific information
  const patterns = [
    /between\s+([^.]{10,100})/i,
    /for\s+the\s+([^.]{10,100})/i,
    /scope\s+of\s+work[:\s]+([^.]{20,200})/i,
    /contract\s+value[:\s]+([^.]{5,50})/i
  ];
  
  const details = [];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      details.push(match[1].trim());
    }
  }
  
  if (details.length > 0) {
    return `Contract agreement ${details.join(', ')}.`;
  }
  
  return 'Contract agreement document outlining terms and conditions for project execution.';
}

function extractCorrespondenceDescription(text) {
  // Look for correspondence-specific information
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 15);
  
  if (sentences.length > 0) {
    // Take the first meaningful sentence as description
    const firstSentence = sentences[0].trim();
    if (firstSentence.length > 20 && firstSentence.length < 200) {
      return `Correspondence regarding: ${firstSentence}.`;
    }
  }
  
  return 'Correspondence document containing project-related communication.';
}

function extractInvoiceDescription(text) {
  // Look for invoice-specific information
  const amountMatch = text.match(/(?:total|amount|sum)[:\s]*[\$£€]?\s*([\d,]+\.?\d*)/i);
  const dateMatch = text.match(/(?:date|invoice\s+date)[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i);
  
  let description = 'Invoice document';
  
  if (amountMatch) {
    description += ` for amount ${amountMatch[1]}`;
  }
  
  if (dateMatch) {
    description += ` dated ${dateMatch[1]}`;
  }
  
  return description + '.';
}

function extractMeetingDescription(text) {
  // Look for meeting-specific information
  const dateMatch = text.match(/(?:meeting\s+date|date)[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i);
  const attendeesMatch = text.match(/(?:attendees|present)[:\s]*([^.]{10,100})/i);
  
  let description = 'Meeting minutes';
  
  if (dateMatch) {
    description += ` from ${dateMatch[1]}`;
  }
  
  if (attendeesMatch) {
    description += ` with ${attendeesMatch[1].trim()}`;
  }
  
  return description + '.';
}

function extractGenericDescription(text) {
  // Extract first meaningful paragraph
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 30);
  
  if (paragraphs.length > 0) {
    const firstParagraph = paragraphs[0].trim();
    if (firstParagraph.length > 50 && firstParagraph.length < 300) {
      return firstParagraph;
    }
  }
  
  // Fallback to first few sentences
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  if (sentences.length > 0) {
    return sentences.slice(0, 2).join('. ').trim() + '.';
  }
  
  return 'Document containing project-related information and details.';
}

/**
 * Apply business rules to analysis
 * @param {Object} analysis - Analysis result
 * @param {Object} file - File object
 * @returns {Object} Analysis with business rules applied
 */
function applyBusinessRules(analysis, file) {
  const enhanced = { ...analysis };
  
  // Set processing recommendations based on confidence
  enhanced.processingRecommendations = {
    requiresHumanReview: enhanced.confidence < 0.7,
    suggestedActions: [],
    riskFlags: []
  };
  
  if (enhanced.confidence < 0.5) {
    enhanced.processingRecommendations.suggestedActions.push('Manual review required');
    enhanced.processingRecommendations.riskFlags.push('Low confidence analysis');
  }
  
  if (!enhanced.organization.id && !enhanced.organization.name) {
    enhanced.processingRecommendations.suggestedActions.push('Organization identification needed');
  }
  
  if (!enhanced.metadata.documentNumber) {
    enhanced.processingRecommendations.suggestedActions.push('Document number assignment needed');
  }
  
  return enhanced;
}

/**
 * Infer document type from file properties
 * @param {Object} file - File object
 * @returns {string} Inferred document type
 */
function inferDocumentTypeFromFile(file) {
  const filename = file.originalname.toLowerCase();
  const fileType = file.mimetype.toLowerCase();

  // Contract-related patterns
  if (filename.includes('contract') || filename.includes('agreement')) {
    return 'Contract Agreement';
  }
  if (filename.includes('claim')) {
    return 'Claim';
  }
  if (filename.includes('correspondence') || filename.includes('letter')) {
    return 'Correspondence';
  }
  if (filename.includes('minutes') || filename.includes('meeting')) {
    return 'Minutes of Meeting';
  }
  if (filename.includes('quotation') || filename.includes('rfq')) {
    return 'Request for Quotation';
  }
  if (filename.includes('instruction') || filename.includes('site')) {
    return 'Site Instruction';
  }
  if (filename.includes('variation') || filename.includes('change')) {
    return 'Variation Notice';
  }
  if (filename.includes('invoice') || filename.includes('bill')) {
    return 'Invoice';
  }

  // File type based inference
  if (fileType === 'application/pdf') {
    return 'Contract Agreement'; // Default for PDFs in contracts
  }
  if (fileType.includes('word') || fileType.includes('document')) {
    return 'Correspondence';
  }
  if (fileType.includes('spreadsheet') || fileType.includes('excel')) {
    return 'Request for Quotation';
  }

  return 'Contract Agreement'; // Default fallback
}

/**
 * Generate LLM-powered description using OpenAI
 * @param {string} text - Document text content
 * @param {string} documentType - Document type
 * @param {string} filename - Original filename
 * @returns {Promise<string>} LLM-generated description
 */
async function generateLLMDescription(text, documentType, filename) {
  if (!openai) {
    throw new Error('OpenAI client not initialized');
  }

  try {
    console.log('[AI Document Analysis] Generating LLM description for:', filename);
    
    // Truncate text if too long (OpenAI has token limits)
    const maxTextLength = 3000;
    const truncatedText = text.length > maxTextLength ? text.substring(0, maxTextLength) + '...' : text;
    
  // Get active LLM configuration from database
  const activeLLM = await supabase
    .from('llm_configurations')
    .select('*')
    .eq('status', 'active')
    .order('last_used', { ascending: false })
    .limit(1)
    .single();

  if (!activeLLM.data) {
    throw new Error('No active LLM configuration found');
  }

  // Initialize appropriate client based on provider
  let client;
  if (activeLLM.data.provider === 'OpenAI') {
    client = new OpenAI({
      apiKey: activeLLM.data.api_key
    });
  } else {
    throw new Error(`Unsupported LLM provider: ${activeLLM.data.provider}`);
  }

  const completion = await client.chat.completions.create({
    model: activeLLM.data.model,
    messages: [
        {
          role: "system",
          content: `You are a document analysis expert specializing in construction and contract management. Your task is to analyze document content and generate concise, professional descriptions that capture the key purpose, content, and context of the document.

Guidelines:
- Generate descriptions between 50-200 words
- Focus on the document's purpose, key content, and business context
- Use professional, clear language appropriate for project management
- Include relevant details like parties involved, scope, dates, amounts when present
- Avoid generic phrases - be specific to the actual content
- For contracts: mention parties, scope, key terms
- For correspondence: mention purpose, sender/recipient context
- For technical documents: mention technical scope and requirements`
        },
        {
          role: "user",
          content: `Analyze this ${documentType} document and generate a professional description:

Filename: ${filename}
Document Type: ${documentType}

Content:
${truncatedText}

Generate a concise, professional description that captures the document's purpose, key content, and business context.`
        }
      ],
      max_tokens: 300,
      temperature: 0.3 // Lower temperature for more consistent, professional output
    });

    const description = completion.choices[0]?.message?.content?.trim();
    
    if (description && description.length > 20) {
      console.log('[AI Document Analysis] LLM description generated successfully');
      return description;
    } else {
      throw new Error('LLM returned empty or invalid description');
    }
    
  } catch (error) {
    console.error('[AI Document Analysis] LLM description generation error:', error);
    throw error;
  }
}

/**
 * Extract title from filename
 * @param {string} filename - The filename
 * @returns {string} Extracted title
 */
function extractTitleFromFilename(filename) {
  // Remove extension
  const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
  
  // Replace underscores and hyphens with spaces
  const cleaned = nameWithoutExt.replace(/[_-]/g, ' ');
  
  // Capitalize first letter of each word
  return cleaned.replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Get analysis status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getAnalysisStatus = async (req, res) => {
  const { analysisId } = req.params;
  
  // For now, return a simple status since we process synchronously
  // In a real implementation, you might store analysis jobs in a database
  res.json({
    analysisId,
    status: 'completed',
    message: 'Analysis completed synchronously'
  });
};

// Export multer upload middleware
export const uploadMiddleware = upload.single('file');
