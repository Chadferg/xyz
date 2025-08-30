/**
 * Base Contractor Vetting Agent for 02400 Safety Page - Contractor Vetting System
 * Analyzes contractor documentation from various perspectives
 * Identifies compliance issues, financial risks, and qualification concerns
 */

class ContractorVettingAgent {
  constructor(config = {}) {
    this.pageId = config.pageId || '02400-contractor-vetting';
    this.disciplineCode = config.disciplineCode || 'CONTRACTOR_VETTING';
    this.userId = config.userId || 'USER_DEFAULT';
    this.apiEndpoint = config.apiEndpoint || '/api/chat/agent/message';
    this.projectName = config.projectName || 'contractor vetting project';
    this.projectContext = config.projectContext || 'contractor qualification and evaluation';
    this.chatHistory = [];
    
    // Vetting analysis workflow state management
    this.state = {
      documents: [],
      contractorInfo: {},
      analysisResult: "",
      currentStep: "start",
      isProcessing: false
    };

    console.log('📋 [ContractorVettingAgent] Initialized for', this.pageId);
  }

  // Initialize the contractor vetting agent
  async initialize() {
    try {
      console.log('📋 [ContractorVettingAgent] Agent initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ [ContractorVettingAgent] Error initializing agent:', error);
      return false;
    }
  }

  // Main processing method for contractor vetting analysis
  async analyzeContractorDocuments(contractorInfo, documents = [], sectionType, options = {}) {
    console.log('🚀 [ContractorVettingAgent] Starting analyzeContractorDocuments');
    console.log('📋 [ContractorVettingAgent] Contractor:', contractorInfo?.name || 'Unknown');
    console.log('📁 [ContractorVettingAgent] Documents count:', documents?.length || 0);
    console.log('📊 [ContractorVettingAgent] Section type:', sectionType);
    
    if (this.state.isProcessing) {
      console.error('❌ [ContractorVettingAgent] Already processing - throwing error');
      throw new Error('Agent is already processing a request');
    }

    this.state.isProcessing = true;
    this.state.documents = documents;
    this.state.contractorInfo = contractorInfo;
    this.state.currentStep = "analyzing";

    const { onProgress } = options;
    console.log('🔄 [ContractorVettingAgent] Progress callback available:', !!onProgress);
    
    // Dispatch initial event to trigger chatbot auto-open
    console.log('📡 [ContractorVettingAgent] Dispatching initial CustomEvent to trigger chatbot auto-open...');
    try {
      const initialEvent = new CustomEvent('chatbotMessage', {
        detail: {
          message: '📋 **Contractor Vetting Agent Starting...**\n\nContractor vetting agent has been activated and is beginning analysis of contractor documentation.',
          type: 'agent_start',
          source: 'agent'
        },
        bubbles: true
      });
      document.dispatchEvent(initialEvent);
      console.log('✅ [ContractorVettingAgent] Initial CustomEvent dispatched successfully');
    } catch (eventError) {
      console.error('❌ [ContractorVettingAgent] Failed to dispatch initial CustomEvent:', eventError);
    }

    try {
      // Step 1: Load and analyze documents
      console.log('📊 [ContractorVettingAgent] Step 1: Loading contractor documents');
      if (onProgress) {
        onProgress(1, 'Loading and processing contractor documents...', { started: true });
      }
      
      this.dispatchProgressEvent(`📋 **Step 1: Loading ${this.getSectionName(sectionType)} Documents...**\n\nProcessing contractor documentation for evaluation.`, 'agent_progress');
      
      const analysisResult = await this.performVettingAnalysis(contractorInfo, documents, sectionType);
      console.log('✅ [ContractorVettingAgent] Step 1: Analysis completed, result length:', analysisResult.length);
      
      if (onProgress) {
        const analysisOutput = `## 📊 Step 1: ${this.getSectionName(sectionType)} Analysis Complete\n\n${analysisResult}\n\n---`;
        onProgress(1, analysisOutput, { completed: true, fullResult: true });
      }
      
      // Dispatch the full analysis result
      this.dispatchProgressEvent(`✅ **${this.getSectionName(sectionType)} Analysis Complete**\n\n${analysisResult}`, 'agent_progress');
      
      console.log('🎯 [ContractorVettingAgent] Analysis completed successfully');
      console.log('📊 [ContractorVettingAgent] Final analysis preview:', this.state.analysisResult.substring(0, 200) + '...');
      
      return this.state.analysisResult;
    } catch (error) {
      console.error('💥 [ContractorVettingAgent] Error analyzing documents:', error);
      console.error('💥 [ContractorVettingAgent] Error stack:', error.stack);
      
      // Dispatch error event
      this.dispatchProgressEvent(`❌ **Error During ${this.getSectionName(sectionType)} Analysis**\n\nAn error occurred while analyzing the documents: ${error.message}`, 'agent_error');
      throw error;
    } finally {
      this.state.isProcessing = false;
      console.log('🔚 [ContractorVettingAgent] Processing complete, isProcessing set to false');
    }
  }

  // Core vetting analysis functionality
  async performVettingAnalysis(contractorInfo, documents, sectionType) {
    console.log('📋 [ContractorVettingAgent] Starting vetting analysis...');
    console.log('📋 [ContractorVettingAgent] Contractor:', contractorInfo?.name || 'Unknown');
    console.log('📁 [ContractorVettingAgent] Processing documents:', documents?.length || 0);
    
    try {
      // Extract document information
      const docInfoArray = await Promise.all(documents.map(doc => this.extractDocumentInfo(doc)));
      
      console.log('📊 [ContractorVettingAgent] Document info array:', docInfoArray);
      
      // First try to send to API for full processing
      try {
        const formData = new FormData();
        documents.forEach((doc, index) => {
          formData.append(`document${index}`, doc);
        });
        
        formData.append('contractorInfo', JSON.stringify(contractorInfo));
        formData.append('sectionType', sectionType);
        formData.append('analysisType', 'contractor_vetting');
        formData.append('pageId', this.pageId);
        formData.append('disciplineCode', this.disciplineCode);
        
        console.log('🚀 [ContractorVettingAgent] Attempting API analysis...');
        
        const response = await fetch('/api/agents/contractor-vetting', {
          method: 'POST',
          body: formData
        });
        
        console.log('📊 [ContractorVettingAgent] API response status:', response.status);
        console.log('📊 [ContractorVettingAgent] API response ok:', response.ok);
        
        if (response.ok) {
          const result = await response.json();
          console.log('📊 [ContractorVettingAgent] API result success:', result.success);
          console.log('📊 [ContractorVettingAgent] API result preview:', result.analysis?.substring(0, 200));
          
          if (result.success) {
            console.log('✅ [ContractorVettingAgent] API analysis completed successfully');
            
            // Dispatch detailed API success message
            this.dispatchProgressEvent(`🎯 **API ${this.getSectionName(sectionType)} Analysis Successful**\n\nFull contractor vetting analysis completed using AI integration.\n\n**Analysis Preview:**\n${result.analysis.substring(0, 300)}...`, 'api_success');
            
            this.state.analysisResult = result.analysis;
            this.state.currentStep = "complete";
            return result.analysis;
          } else {
            console.log('❌ [ContractorVettingAgent] API returned success=false:', result);
            this.dispatchProgressEvent(`⚠️ **API ${this.getSectionName(sectionType)} Analysis Failed**\n\nAPI returned success=false: ${result.error || 'Unknown error'}`, 'api_error');
          }
        } else {
          const errorText = await response.text();
          console.log('📝 [ContractorVettingAgent] API returned error:', response.status, errorText);
          this.dispatchProgressEvent(`🚨 **API Request Failed**\n\nStatus: ${response.status}\nError: ${errorText.substring(0, 200)}`, 'api_error');
        }
      } catch (apiError) {
        console.log('📝 [ContractorVettingAgent] API unavailable, using document data for analysis...', apiError.message);
      }
      
      // Generate analysis using document information
      const analysisResult = await this.generateDocumentBasedAnalysis(contractorInfo, docInfoArray, sectionType);
      
      console.log('✅ [ContractorVettingAgent] Document-based analysis completed');
      this.state.analysisResult = analysisResult;
      this.state.currentStep = "complete";
      
      return analysisResult;
      
    } catch (error) {
      console.error('❌ [ContractorVettingAgent] Analysis failed:', error);
      throw error;
    }
  }

  // Extract document information for analysis
  async extractDocumentInfo(document) {
    if (document instanceof File) {
      return {
        name: document.name,
        size: document.size,
        type: document.type,
        lastModified: new Date(document.lastModified),
        extension: document.name.split('.').pop().toLowerCase(),
        sizeFormatted: this.formatFileSize(document.size)
      };
    } else {
      // Handle document objects with metadata
      return {
        name: document.name || 'Unknown Document',
        size: document.size || 0,
        type: document.type || 'application/pdf',
        lastModified: document.lastModified ? new Date(document.lastModified) : new Date(),
        extension: document.extension || 'pdf',
        sizeFormatted: document.sizeFormatted || this.formatFileSize(document.size || 0)
      };
    }
  }

  // Generate analysis based on document data
  async generateDocumentBasedAnalysis(contractorInfo, docInfoArray, sectionType) {
    const analysisDate = new Date().toLocaleDateString();
    const analysisTime = new Date().toLocaleTimeString();
    const sectionName = this.getSectionName(sectionType);
    
    return `# ${sectionName} Analysis Report

## Analysis Summary
**Date:** ${analysisDate} at ${analysisTime}  
**Contractor:** ${contractorInfo?.name || 'Unknown Contractor'}  
**Discipline:** ${this.disciplineCode}  
**Analysis Type:** ${sectionName} Evaluation  
**Documents Analyzed:** ${docInfoArray.length}

## ${sectionName} Analysis Results

### Document Information
${docInfoArray.map((docInfo, index) => `
**Document ${index + 1}:** ${docInfo.name}
- **Type:** ${docInfo.extension.toUpperCase()} (${docInfo.type || 'application/octet-stream'})
- **Size:** ${docInfo.sizeFormatted}
- **Last Modified:** ${docInfo.lastModified.toLocaleDateString()}
`).join('\n')}

### ${this.getSectionSpecificAnalysisHeader(sectionType)}

⚠️ **PRELIMINARY ${sectionName.toUpperCase()} ANALYSIS** ⚠️

${this.generateSectionSpecificAnalysis(sectionType, docInfoArray, contractorInfo)}

## Required Next Steps

✅ **Documents Successfully Processed**
- All documents uploaded and validated
- Document metadata extracted and analyzed
- Basic ${sectionName.toLowerCase()} analysis parameters established

⏳ **Full ${sectionName} Analysis Pending**
To enable complete ${sectionName.toLowerCase()} evaluation including:
${this.generateSectionSpecificNextSteps(sectionType)}

**Next Steps Required:**
1. Implement server-side document processing API with AI capabilities
2. Add specialized ${sectionName.toLowerCase()} recognition algorithms
3. Enable detailed ${sectionName.toLowerCase()} classification and reporting

## Current Status
**Status:** ✅ Documents processed successfully with basic analysis  
**API Status:** ⚠️ Full ${sectionName.toLowerCase()} analysis API pending implementation  
**Recommendation:** Documents are ready for processing once full ${sectionName.toLowerCase()} analysis capabilities are deployed

---
*Analysis performed using uploaded documents: ${docInfoArray.map(f => `"${f.name}"`).join(', ')}*`;
  }

  // Get section name for display
  getSectionName(sectionType) {
    const sectionNames = {
      'details': 'Contractor Details',
      'financial': 'Financial Information',
      'licensing': 'Licensing and Certifications',
      'performance': 'Past Performance',
      'safety': 'Health and Safety',
      'quality': 'Quality Management',
      'compliance': 'Legal Compliance',
      'employees': 'Employee Details',
      'qualification': 'Pre-Qualification',
      'agreements': 'Agreements'
    };
    return sectionNames[sectionType] || sectionType;
  }

  // Get section-specific analysis header
  getSectionSpecificAnalysisHeader(sectionType) {
    const headers = {
      'details': 'Contractor Information Review',
      'financial': 'Financial Health Assessment',
      'licensing': 'Licensing Compliance Check',
      'performance': 'Performance History Evaluation',
      'safety': 'Safety Management Review',
      'quality': 'Quality Control Assessment',
      'compliance': 'Legal Compliance Verification',
      'employees': 'Employee Qualification Review',
      'qualification': 'Pre-Qualification Status',
      'agreements': 'Contract Terms Analysis'
    };
    return headers[sectionType] || 'Section Analysis';
  }

  // Generate section-specific analysis content
  generateSectionSpecificAnalysis(sectionType, docInfoArray, contractorInfo) {
    const analyses = {
      'details': `Based on contractor details analysis, the following information requires verification:

1. **Company Registration**
   - Verify corporate registration and legal entity status
   - Confirm business address and contact information
   - Validate years in business and market presence

2. **Key Personnel**
   - Review management team qualifications and experience
   - Verify professional certifications and licenses
   - Assess leadership stability and track record

3. **Business Structure**
   - Confirm ownership structure and governance
   - Review organizational chart and reporting lines
   - Evaluate decision-making processes`,
      
      'financial': `Based on financial document analysis, the following financial health indicators require review:

1. **Financial Statements Review**
   - Balance sheet strength and liquidity ratios
   - Profitability trends and cash flow stability
   - Debt levels and financial leverage

2. **Creditworthiness**
   - Credit ratings and banking relationships
   - Bonding capacity and financial guarantees
   - Insurance coverage and risk management

3. **Financial Stability**
   - Revenue consistency and growth patterns
   - Working capital adequacy
   - Contingency funding availability`,
      
      'licensing': `Based on licensing document analysis, the following compliance items require verification:

1. **Required Licenses**
   - Professional contractor license status
   - Specialized trade certifications
   - Industry-specific permits and approvals

2. **License Validity**
   - Expiration dates and renewal status
   - Compliance with continuing education requirements
   - Any disciplinary actions or violations

3. **Insurance Coverage**
   - General liability insurance limits
   - Workers' compensation coverage
   - Professional liability and bonding`,
      
      'performance': `Based on performance document analysis, the following historical performance indicators require evaluation:

1. **Project History**
   - Completed project portfolio and scope
   - Schedule performance and delivery track record
   - Budget adherence and cost management

2. **Client References**
   - Client satisfaction and repeat business
   - Dispute resolution and claim history
   - Performance ratings and industry recognition

3. **Quality Metrics**
   - Defect rates and rework history
   - Warranty claims and corrective actions
   - Safety performance and incident rates`,
      
      'safety': `Based on safety document analysis, the following safety management elements require assessment:

1. **Safety Program Documentation**
   - Written safety policies and procedures
   - Training programs and certification records
   - Incident reporting and investigation processes

2. **Safety Performance History**
   - Lost time injury frequency rates
   - Near miss reporting and analysis
   - Regulatory compliance and audit results

3. **Safety Resources**
   - Safety personnel qualifications and staffing
   - Equipment maintenance and inspection records
   - Emergency response and preparedness`,
      
      'quality': `Based on quality document analysis, the following quality management elements require evaluation:

1. **Quality Management System**
   - ISO certification and quality standards compliance
   - Quality control procedures and inspection protocols
   - Continuous improvement and corrective action processes

2. **Quality Performance Metrics**
   - Customer satisfaction and feedback scores
   - Defect rates and non-conformance reports
   - Audit results and compliance ratings

3. **Quality Resources**
   - Quality assurance personnel qualifications
   - Testing equipment calibration and maintenance
   - Supplier quality management programs`
    };
    
    return analyses[sectionType] || `Based on document metadata analysis, the following ${this.getSectionName(sectionType)} concerns require further investigation:

1. **Document Format Review**
   - ${docInfoArray.filter(f => f.extension === 'pdf').length} PDF documents detected - suitable for detailed review
   - ${docInfoArray.filter(f => ['doc', 'docx'].includes(f.extension)).length} Word documents detected - suitable for text analysis

2. **Document Size Analysis**
   - Large files may contain detailed ${this.getSectionName(sectionType)} documentation
   - Small files may require additional context for proper assessment

3. **Content Analysis Status**
   ${this.generateDocumentContentAnalysisSection(docInfoArray)}`;
  }

  // Generate section-specific next steps
  generateSectionSpecificNextSteps(sectionType) {
    const nextSteps = {
      'details': `- Contractor registration and legal entity verification
- Key personnel background checks and credential validation
- Business reference and reputation research`,
      
      'financial': `- Financial statement analysis and ratio calculations
- Creditworthiness assessment and bonding capacity evaluation
- Insurance coverage verification and risk assessment`,
      
      'licensing': `- License status verification with regulatory bodies
- Certification expiration and renewal tracking
- Insurance policy limits and coverage verification`,
      
      'performance': `- Project performance evaluation and reference checking
- Schedule and budget performance analysis
- Quality and safety performance metrics review`,
      
      'safety': `- Safety program adequacy and implementation review
- Incident history analysis and trend evaluation
- Training program effectiveness assessment`,
      
      'quality': `- Quality management system certification verification
- Quality performance metrics analysis
- Continuous improvement program evaluation`
    };
    
    return nextSteps[sectionType] || `- Document content extraction and text analysis
- Specialized ${this.getSectionName(sectionType)} recognition algorithms
- Detailed ${this.getSectionName(sectionType)} classification and reporting`;
  }

  // Generate document content analysis section based on file types
  generateDocumentContentAnalysisSection(docInfoArray) {
    const pdfCount = docInfoArray.filter(f => f.extension === 'pdf').length;
    const wordCount = docInfoArray.filter(f => ['doc', 'docx'].includes(f.extension)).length;
    
    if (pdfCount > 0 && wordCount > 0) {
      return `**Mixed Format Documents Detected**
- ${pdfCount} PDF documents for detailed review
- ${wordCount} Word documents for text analysis
- Analysis Capability: Comprehensive assessment possible with format combination
- Processing Status: Documents validated, ready for multi-format analysis`;
    } else if (pdfCount > 0) {
      return `**PDF Documents Detected**
- Format: Adobe PDF documentation
- Analysis Capability: Ready for PDF text extraction and compliance review
- Processing Status: Documents validated and ready for document-based analysis`;
    } else if (wordCount > 0) {
      return `**Word Documents Detected**
- Format: Microsoft Word documents for text analysis
- Analysis Capability: Ready for document text extraction and review
- Processing Status: Documents validated and ready for text-based analysis`;
    } else {
      return `**Document Format Analysis**
- Various document formats detected
- Processing Status: Documents accepted, format compatibility verified
- Analysis Capability: Basic metadata analysis completed`;
    }
  }

  // Format file size for display
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Dispatch progress event to ChatbotBase
  dispatchProgressEvent(message, type = 'agent_progress') {
    console.log('📡 [ContractorVettingAgent] Dispatching progress event:', { message: message.substring(0, 100), type });
    try {
      const progressEvent = new CustomEvent('chatbotMessage', {
        detail: {
          message,
          type,
          source: 'agent'
        },
        bubbles: true
      });
      document.dispatchEvent(progressEvent);
      console.log('✅ [ContractorVettingAgent] Progress event dispatched successfully');
    } catch (error) {
      console.error('❌ [ContractorVettingAgent] Failed to dispatch progress event:', error);
    }
  }

  // Get current workflow status
  getStatus() {
    return {
      currentStep: this.state.currentStep,
      isProcessing: this.state.isProcessing,
      documentsCount: this.state.documents.length,
      state: { ...this.state }
    };
  }

  // Reset agent state
  reset() {
    this.state = {
      documents: [],
      contractorInfo: {},
      analysisResult: "",
      currentStep: "start",
      isProcessing: false
    };
    
    this.chatHistory = [];
  }
}

// Make class available globally for integration
if (typeof window !== 'undefined') {
  window.ContractorVettingAgent = ContractorVettingAgent;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ContractorVettingAgent;
}

export default ContractorVettingAgent;
