/**
 * AI Document Analysis Service
 * Handles AI-powered document analysis for metadata extraction and content understanding
 */

class AIDocumentAnalysisService {
  constructor() {
    this.apiEndpoint = '/api/ai/document-analysis';
  }

  /**
   * Analyze a document file using AI
   * @param {File} file - The file to analyze
   * @param {Object} options - Analysis options
   * @returns {Promise<Object>} Analysis results
   */
  async analyzeDocument(file, options = {}) {
    try {
      console.log('[AIDocumentAnalysisService] Starting document analysis for:', file.name);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('options', JSON.stringify({
        extractMetadata: true,
        detectDocumentType: true,
        extractEntities: true,
        confidenceThreshold: 0.7,
        ...options
      }));

      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`AI analysis failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('[AIDocumentAnalysisService] Analysis complete:', result);

      return this.processAnalysisResult(result, file);
    } catch (error) {
      console.error('[AIDocumentAnalysisService] Analysis error:', error);
      
      // Return fallback analysis based on file properties
      return this.createFallbackAnalysis(file);
    }
  }

  /**
   * Process and normalize AI analysis results
   * @param {Object} rawResult - Raw AI analysis result
   * @param {File} file - Original file
   * @returns {Object} Processed analysis
   */
  processAnalysisResult(rawResult, file) {
    return {
      // Organization detection
      organization: {
        id: rawResult.organization?.id || null,
        name: rawResult.organization?.name || null,
        confidence: rawResult.organization?.confidence || 0
      },

      // Project detection
      project: {
        id: rawResult.project?.id || null,
        name: rawResult.project?.name || null,
        confidence: rawResult.project?.confidence || 0
      },

      // Document type classification
      documentType: {
        value: rawResult.documentType?.value || this.inferDocumentTypeFromFile(file),
        confidence: rawResult.documentType?.confidence || 0.5,
        suggestions: rawResult.documentType?.suggestions || []
      },

      // Content summary
      summary: rawResult.summary || `${file.type} document: ${file.name}`,

      // Key entities extracted
      keyEntities: rawResult.entities || [],

      // Metadata suggestions
      metadata: {
        title: rawResult.metadata?.title || this.extractTitleFromFilename(file.name),
        description: rawResult.metadata?.description || this.generateSmartDescription(file, rawResult.documentType?.value),
        tags: rawResult.metadata?.tags || [],
        projectPhase: rawResult.metadata?.projectPhase || null,
        projectPhaseName: rawResult.metadata?.projectPhaseName || null,
        documentNumber: rawResult.metadata?.documentNumber || null
      },

      // Processing recommendations
      processingRecommendations: {
        requiresHumanReview: rawResult.confidence < 0.8,
        suggestedActions: rawResult.processingRecommendations?.suggestedActions || [],
        riskFlags: rawResult.processingRecommendations?.riskFlags || []
      },

      // Raw analysis for debugging
      raw: rawResult
    };
  }

  /**
   * Create fallback analysis when AI service is unavailable
   * @param {File} file - The file to analyze
   * @returns {Object} Fallback analysis
   */
  createFallbackAnalysis(file) {
    console.log('[AIDocumentAnalysisService] Creating fallback analysis for:', file.name);
    
    const documentType = this.inferDocumentTypeFromFile(file);
    
    return {
      organization: { id: null, name: null, confidence: 0 },
      project: { id: null, name: null, confidence: 0 },
      documentType: {
        value: documentType,
        confidence: 0.3,
        suggestions: []
      },
      summary: `Document analysis unavailable. File: ${file.name} (${file.type})`,
      keyEntities: [],
      metadata: {
        title: this.extractTitleFromFilename(file.name),
        description: this.generateSmartDescription(file, documentType),
        tags: [],
        projectPhase: null,
        projectPhaseName: null,
        documentNumber: null
      },
      processingRecommendations: {
        requiresHumanReview: true,
        suggestedActions: ['Manual metadata entry required'],
        riskFlags: ['AI analysis unavailable']
      },
      raw: { fallback: true, reason: 'AI service unavailable' }
    };
  }

  /**
   * Infer document type from file properties
   * @param {File} file - The file to analyze
   * @returns {string} Inferred document type
   */
  inferDocumentTypeFromFile(file) {
    const filename = file.name.toLowerCase();
    const fileType = file.type.toLowerCase();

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
   * Extract title from filename
   * @param {string} filename - The filename
   * @returns {string} Extracted title
   */
  extractTitleFromFilename(filename) {
    // Remove extension
    const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
    
    // Replace underscores and hyphens with spaces
    const cleaned = nameWithoutExt.replace(/[_-]/g, ' ');
    
    // Capitalize first letter of each word
    return cleaned.replace(/\b\w/g, l => l.toUpperCase());
  }

  /**
   * Generate smart description based on file and document type
   * @param {File} file - The file object
   * @param {string} documentType - The document type
   * @returns {string} Generated description
   */
  generateSmartDescription(file, documentType) {
    if (!documentType) {
      documentType = this.inferDocumentTypeFromFile(file);
    }

    const filename = file.name.toLowerCase();
    const fileSize = Math.round(file.size / 1024);
    const fileType = file.type;
    const docName = this.extractTitleFromFilename(file.name);

    // Generate context-aware descriptions with more specific details
    let description = '';

    switch (documentType) {
      case 'Contract Agreement':
        description = `Contract document "${docName}" containing legally binding terms for project execution. `;
        if (filename.includes('amendment') || filename.includes('variation')) {
          description += 'This amendment modifies existing contract terms - review changes carefully.';
        } else if (filename.includes('draft')) {
          description += 'Draft version - requires legal review before execution.';
        } else if (filename.includes('final') || filename.includes('executed')) {
          description += 'Executed contract - verify all signatures and attachments are present.';
        } else {
          description += 'Contains key clauses: scope of work, payment terms, deliverables, and liabilities.';
        }
        break;

      case 'Correspondence':
        description = `Business communication "${docName}" regarding project matters. `;
        if (filename.includes('email') || filename.includes('letter')) {
          description += 'Formal correspondence - check for required actions or responses.';
        } else if (filename.includes('memo') || filename.includes('note')) {
          description += 'Internal memo - verify distribution list and follow-up actions.';
        } else if (filename.includes('client') || filename.includes('customer')) {
          description += 'Client communication - ensure proper filing and response tracking.';
        } else {
          description += 'Contains important project updates or decisions requiring documentation.';
        }
        break;

      case 'Minutes of Meeting':
        description = `Meeting record "${docName}" documenting key discussions and decisions. `;
        if (filename.includes('kickoff') || filename.includes('startup')) {
          description += 'Project initiation meeting - verify attendance and agreed milestones.';
        } else if (filename.includes('progress') || filename.includes('status')) {
          description += 'Progress review - check action items and responsible parties.';
        } else if (filename.includes('closeout') || filename.includes('final')) {
          description += 'Project closure meeting - confirm all deliverables are completed.';
        } else {
          description += 'Review for: decisions made, action items, and follow-up requirements.';
        }
        break;

      case 'Request for Quotation':
        description = `Procurement document "${docName}" soliciting vendor proposals. `;
        if (filename.includes('technical') || filename.includes('spec')) {
          description += 'Technical specifications included - verify completeness and requirements.';
        } else if (filename.includes('commercial') || filename.includes('price')) {
          description += 'Commercial terms outlined - review pricing structure and conditions.';
        } else {
          description += 'Contains requirements for goods/services - check evaluation criteria.';
        }
        break;

      case 'Site Instruction':
        description = `Field directive "${docName}" for construction activities. `;
        if (filename.includes('safety') || filename.includes('security')) {
          description += 'Safety-related instruction - confirm compliance measures are documented.';
        } else if (filename.includes('quality') || filename.includes('qc')) {
          description += 'Quality control instruction - verify inspection requirements.';
        } else {
          description += 'Technical directive - confirm implementation details and timelines.';
        }
        break;

      case 'Variation Notice':
        description = `Change order "${docName}" modifying project scope. `;
        if (filename.includes('cost') || filename.includes('price')) {
          description += 'Includes financial impact - verify approved budget adjustments.';
        } else if (filename.includes('time') || filename.includes('schedule')) {
          description += 'Affects project timeline - confirm revised completion dates.';
        } else {
          description += 'Scope modification - check approved change documentation.';
        }
        break;

      case 'Claim':
        description = `Formal claim "${docName}" requesting contractual adjustments. `;
        if (filename.includes('delay') || filename.includes('extension')) {
          description += 'Time-related claim - review delay analysis and entitlement.';
        } else if (filename.includes('cost') || filename.includes('additional')) {
          description += 'Financial claim - verify supporting documentation and calculations.';
        } else {
          description += 'Requires detailed evaluation of contractual basis and merits.';
        }
        break;

      default:
        description = `${documentType} document "${docName}" requiring specialized review. `;
        description += 'Verify proper categorization and processing requirements.';
    }

    // Add actionable metadata
    description += `\n\nKey details:`;
    description += `\n- File: ${file.name}`;
    description += `\n- Size: ${fileSize} KB`;
    description += `\n- Type: ${fileType}`;
    
    if (fileType === 'application/pdf') {
      description += '\n- PDF document: Check for embedded metadata and digital signatures';
    } else if (fileType.includes('word')) {
      description += '\n- Word document: Review track changes and comments if enabled';
    } else if (fileType.includes('image')) {
      description += '\n- Image file: Verify OCR was performed if containing text';
    }

    return description;
  }

  /**
   * Validate analysis results against business rules
   * @param {Object} analysis - Analysis results
   * @param {Object} context - Validation context
   * @returns {Object} Validation results
   */
  validateAnalysis(analysis, context = {}) {
    const validation = {
      isValid: true,
      warnings: [],
      errors: [],
      suggestions: []
    };

    // Check confidence levels
    if (analysis.documentType.confidence < 0.5) {
      validation.warnings.push('Low confidence in document type classification');
      validation.suggestions.push('Please review and confirm document type');
    }

    if (analysis.organization.confidence < 0.7 && analysis.organization.id) {
      validation.warnings.push('Uncertain organization detection');
      validation.suggestions.push('Please verify organization selection');
    }

    // Check for required metadata
    if (!analysis.metadata.title || analysis.metadata.title.length < 3) {
      validation.errors.push('Document title is required and must be at least 3 characters');
      validation.isValid = false;
    }

    // Business rule validations
    if (context.requiresDocumentNumber && !analysis.metadata.documentNumber) {
      validation.warnings.push('Document number not detected - may need manual generation');
    }

    return validation;
  }

  /**
   * Batch analyze multiple documents
   * @param {File[]} files - Array of files to analyze
   * @param {Object} options - Analysis options
   * @returns {Promise<Object[]>} Array of analysis results
   */
  async batchAnalyze(files, options = {}) {
    console.log('[AIDocumentAnalysisService] Starting batch analysis for', files.length, 'files');
    
    const results = [];
    const batchSize = options.batchSize || 3; // Process 3 files at a time
    
    for (let i = 0; i < files.length; i += batchSize) {
      const batch = files.slice(i, i + batchSize);
      const batchPromises = batch.map(file => this.analyzeDocument(file, options));
      
      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
      } catch (error) {
        console.error('[AIDocumentAnalysisService] Batch analysis error:', error);
        // Add fallback results for failed batch
        const fallbackResults = batch.map(file => this.createFallbackAnalysis(file));
        results.push(...fallbackResults);
      }
    }
    
    console.log('[AIDocumentAnalysisService] Batch analysis complete:', results.length, 'results');
    return results;
  }

  /**
   * Get analysis status for a document
   * @param {string} analysisId - Analysis ID
   * @returns {Promise<Object>} Analysis status
   */
  async getAnalysisStatus(analysisId) {
    try {
      const response = await fetch(`${this.apiEndpoint}/status/${analysisId}`);
      if (!response.ok) {
        throw new Error(`Status check failed: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('[AIDocumentAnalysisService] Status check error:', error);
      return { status: 'unknown', error: error.message };
    }
  }
}

// Export singleton instance
const aiDocumentAnalysisService = new AIDocumentAnalysisService();
export default aiDocumentAnalysisService;
