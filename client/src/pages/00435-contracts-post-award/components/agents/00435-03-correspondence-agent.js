// Correspondence Response Agent for 00435 Contracts Post-Award
// Based on the workflow: correspondence_analyser -> specialist agents -> contracts_manager -> final response
// Refactored to use generic patterns while maintaining backward compatibility

import GenericCorrespondenceAgentPrompts from './00435-03-generic-correspondence-agent-prompts.js';

const {
  buildGenericCorrespondenceAnalyzerPrompt,
  buildGenericIdentifierExtractorPrompt,
  buildGenericSpecialistAgentPrompt,
  buildGenericContractsManagerPrompt,
  buildGenericFinalFormattingPrompt,
  buildGenericMetadataFilters,
  extractGenericIdentifiers
} = GenericCorrespondenceAgentPrompts || {};

class CorrespondenceAgent {
  constructor(config = {}) {
    this.pageId = config.pageId || '00435';
    this.disciplineCode = config.disciplineCode || 'CONTRACTS';
    this.userId = config.userId || 'USER_DEFAULT';
    this.apiEndpoint = config.apiEndpoint || '/api/chat/agent/message';
    this.chatHistory = [];
    
    // Workflow state management
    this.state = {
      question: "",
      analysis_sum_complete: "",
      ref_list_variations: "",
      ref_list_tech_docs: "",
      ref_list_corresp: "",
      ref_list_clauses: "",
      retrieved_variation_docs: "",
      retrieved_tech_docs: "",
      retrieved_corresp_docs: "",
      retrieved_contract_clauses: "",
      comments_variation_docs: "",
      comments_tech_docs: "",
      comments_corresp_docs: "",
      comments_clauses_docs: "",
      comments_all: "",
      final_response: "",
      current_step: "start"
    };

    // Agent workflow steps
    this.workflow = [
      'correspondence_analyser',
      'identifier_extraction',
      'document_retrieval',
      'specialist_analysis',
      'contracts_manager',
      'human_review',
      'final_formatting'
    ];

    this.currentStepIndex = 0;
    this.isProcessing = false;
  }

  // Initialize the agent
  async initialize() {
    try {
      console.log('Correspondence Agent initialized successfully');
      return true;
    } catch (error) {
      console.error('Error initializing Correspondence Agent:', error);
      return false;
    }
  }

  // Main processing method
  async processCorrespondence(correspondence) {
    if (this.isProcessing) {
      throw new Error('Agent is already processing a request');
    }

    this.isProcessing = true;
    this.state.question = correspondence;
    this.currentStepIndex = 0;

    try {
      // Step 1: Correspondence Analysis
      await this.runCorrespondenceAnalyser();
      
      // Step 2: Extract identifiers for different document types
      await this.extractIdentifiers();
      
      // Step 3: Retrieve documents
      await this.retrieveDocuments();
      
      // Step 4: Run specialist agents
      await this.runSpecialistAgents();
      
      // Step 5: Contracts manager final review
      await this.runContractsManager();
      
      // Step 6: Format final response
      await this.formatFinalResponse();
      
      return this.state.final_response;
    } catch (error) {
      console.error('Error processing correspondence:', error);
      throw error;
    } finally {
      this.isProcessing = false;
    }
  }

  // Step 1: Correspondence Analyser
  async runCorrespondenceAnalyser() {
    const prompt = this.buildCorrespondenceAnalyserPrompt();
    
    try {
      const response = await this.callLLM(prompt, {
        model: 'gpt-4-turbo-preview',
        temperature: 0.9
      });
      
      this.state.analysis_sum_complete = response;
      this.state.current_step = 'correspondence_analyser_complete';
      
      return response;
    } catch (error) {
      console.error('Error in correspondence analyser:', error);
      throw error;
    }
  }

  // Step 2: Extract identifiers from analysis
  async extractIdentifiers() {
    const extractors = [
      { type: 'variations', key: 'ref_list_variations' },
      { type: 'technical_documents', key: 'ref_list_tech_docs' },
      { type: 'correspondence', key: 'ref_list_corresp' },
      { type: 'clauses', key: 'ref_list_clauses' }
    ];

    for (const extractor of extractors) {
      try {
        const identifier = await this.extractIdentifier(extractor.type);
        this.state[extractor.key] = identifier;
      } catch (error) {
        console.error(`Error extracting ${extractor.type} identifier:`, error);
        this.state[extractor.key] = "";
      }
    }
  }

  // Extract specific identifier type
  async extractIdentifier(type) {
    const prompt = buildGenericIdentifierExtractorPrompt(this.state.analysis_sum_complete, type);
    
    try {
      const response = await this.callLLM(prompt, {
        model: 'gpt-4o-mini',
        temperature: 0.1
      });
      
      return response.trim();
    } catch (error) {
      console.error(`Error extracting ${type} identifier:`, error);
      return "N/A";
    }
  }

  // Step 3: Retrieve documents (simulated - would connect to vector store)
  async retrieveDocuments() {
    const retrievalTasks = [
      { query: this.state.ref_list_variations, key: 'retrieved_variation_docs' },
      { query: this.state.ref_list_tech_docs, key: 'retrieved_tech_docs' },
      { query: this.state.ref_list_corresp, key: 'retrieved_corresp_docs' },
      { query: this.state.ref_list_clauses, key: 'retrieved_contract_clauses' }
    ];

    for (const task of retrievalTasks) {
      if (task.query && task.query !== "N/A") {
        try {
          const documents = await this.retrieveFromVectorStore(task.query);
          this.state[task.key] = documents;
        } catch (error) {
          console.error(`Error retrieving documents for ${task.key}:`, error);
          this.state[task.key] = "No relevant documents found.";
        }
      } else {
        this.state[task.key] = "No documents to retrieve.";
      }
    }
  }

  // Simulated vector store retrieval
  async retrieveFromVectorStore(query) {
    // In a real implementation, this would connect to Supabase or another vector store
    return `Retrieved documents for query: "${query}"\n[Simulated document content would appear here]`;
  }

  // Step 4: Run specialist agents
  async runSpecialistAgents() {
    const specialists = [
      {
        name: 'variation_engineer',
        input: this.state.retrieved_variation_docs,
        output: 'comments_variation_docs'
      },
      {
        name: 'multidisciplinary_engineer',
        input: this.state.retrieved_tech_docs,
        output: 'comments_tech_docs'
      },
      {
        name: 'contracts_engineer_corresp',
        input: this.state.retrieved_corresp_docs,
        output: 'comments_corresp_docs'
      },
      {
        name: 'contracts_engineer_clauses',
        input: this.state.retrieved_contract_clauses,
        output: 'comments_clauses_docs'
      }
    ];

    for (const specialist of specialists) {
      try {
        const comment = await this.runSpecialistAgent(specialist.name, specialist.input);
        this.state[specialist.output] = comment;
      } catch (error) {
        console.error(`Error running ${specialist.name}:`, error);
        this.state[specialist.output] = `Error processing ${specialist.name} analysis.`;
      }
    }

    // Combine all comments
    this.state.comments_all = this.combineComments();
  }

  // Run individual specialist agent
  async runSpecialistAgent(agentName, input) {
    const prompt = buildGenericSpecialistAgentPrompt(agentName, input, this.state.question);
    
    try {
      const response = await this.callLLM(prompt, {
        model: 'gpt-4-turbo-preview',
        temperature: 0.9
      });
      
      return response;
    } catch (error) {
      console.error(`Error in ${agentName}:`, error);
      throw error;
    }
  }

  // Combine all specialist comments
  combineComments() {
    const comments = [
      this.state.comments_variation_docs,
      this.state.comments_tech_docs,
      this.state.comments_corresp_docs,
      this.state.comments_clauses_docs
    ].filter(comment => comment && comment.trim() !== "");

    return comments.join('\n\n--- \n\n');
  }

  // Step 5: Contracts Manager final review
  async runContractsManager() {
    const prompt = buildGenericContractsManagerPrompt(this.state.comments_all, this.state.question);
    
    try {
      const response = await this.callLLM(prompt, {
        model: 'gpt-4-turbo-preview',
        temperature: 0.9
      });
      
      this.state.final_response = response;
      return response;
    } catch (error) {
      console.error('Error in contracts manager:', error);
      throw error;
    }
  }

  // Step 6: Format final response
  async formatFinalResponse() {
    const prompt = buildGenericFinalFormattingPrompt(this.state.final_response);
    
    try {
      const response = await this.callLLM(prompt, {
        model: 'gpt-4o-mini',
        temperature: 0.1
      });
      
      this.state.final_response = response;
      return response;
    } catch (error) {
      console.error('Error formatting final response:', error);
      // If formatting fails, return the unformatted response
      return this.state.final_response;
    }
  }

  // Build the correspondence analyser prompt
  buildCorrespondenceAnalyserPrompt() {
    return buildGenericCorrespondenceAnalyzerPrompt(this.state.question);
  }

  // Generic LLM call method
  async callLLM(prompt, options = {}) {
    const defaultOptions = {
      model: 'gpt-4-turbo-preview',
      temperature: 0.9,
      max_tokens: 4000
    };

    const config = { ...defaultOptions, ...options };

    try {
      // In a real implementation, this would call your LLM API
      // For now, we'll simulate a response
      console.log('LLM Call:', { prompt: prompt.substring(0, 100) + '...', config });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Return a simulated response based on the prompt content
      return this.simulateLLMResponse(prompt, config);
    } catch (error) {
      console.error('Error calling LLM:', error);
      throw error;
    }
  }

  // Simulate LLM response for testing
  simulateLLMResponse(prompt, config) {
    if (prompt.includes('Correspondence Analyser')) {
      return `**1. Deconstruction of Incoming Correspondence:**
- Sender: [Simulated Sender]
- Recipient: [Simulated Recipient]
- Date: [Simulated Date]
- Subject: [Simulated Subject]
- Key Issues: 
  • Issue 1: [Simulated key issue]
  • Issue 2: [Simulated key issue]
- Explicitly Referenced Documents:
  - Correspondence: [Simulated correspondence reference]
  - Variations/Changes: [Simulated variation reference]
  - Technical Documents: [Simulated technical document reference]
  - Contract/SoW Clauses: [Simulated clause reference]

**2. Analysis Summary & Pointers for Specialist Retrieval:**
- **For Correspondence Retrieval:**
  - Semantic Query Text: [Simulated query]
  - Extracted Identifier: [Simulated ID]
- **For Variation/Change Retrieval:**
  - Semantic Query Text: [Simulated query]
  - Extracted Identifier: [Simulated ID]
- **For Technical Document Retrieval:**
  - Semantic Query Text: [Simulated query]
  - Extracted Identifier: [Simulated ID]
- **For Contract/SoW Clause Retrieval:**
  - Semantic Query Text: [Simulated query]
  - Extracted Identifier: [Simulated ID]`;
    }
    
    if (prompt.includes('variation_engineer')) {
      return 'Based on the variation documents retrieved, I recommend reviewing the scope changes and their impact on the project timeline and budget.';
    }
    
    if (prompt.includes('multidisciplinary_engineer')) {
      return 'The technical documents indicate compliance with specifications. However, additional testing may be required for quality assurance.';
    }
    
    if (prompt.includes('contracts_engineer')) {
      return 'The correspondence references are in order. Previous communications support the current position.';
    }
    
    if (prompt.includes('Contracts Manager')) {
      return 'After reviewing all specialist inputs, I recommend proceeding with the proposed approach while ensuring all contractual obligations are met.';
    }
    
    return 'Simulated LLM response for: ' + prompt.substring(0, 50) + '...';
  }

  // Get current workflow status
  getStatus() {
    return {
      currentStep: this.state.current_step,
      isProcessing: this.isProcessing,
      progress: `${this.currentStepIndex}/${this.workflow.length}`,
      state: { ...this.state }
    };
  }

  // Reset agent state
  reset() {
    this.state = {
      question: "",
      analysis_sum_complete: "",
      ref_list_variations: "",
      ref_list_tech_docs: "",
      ref_list_corresp: "",
      ref_list_clauses: "",
      retrieved_variation_docs: "",
      retrieved_tech_docs: "",
      retrieved_corresp_docs: "",
      retrieved_contract_clauses: "",
      comments_variation_docs: "",
      comments_tech_docs: "",
      comments_corresp_docs: "",
      comments_clauses_docs: "",
      comments_all: "",
      final_response: "",
      current_step: "start"
    };
    
    this.currentStepIndex = 0;
    this.isProcessing = false;
    this.chatHistory = [];
  }
}

// Make class available globally for integration
if (typeof window !== 'undefined') {
  window.CorrespondenceAgent = CorrespondenceAgent;
}

export default CorrespondenceAgent;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CorrespondenceAgent;
  module.exports.default = CorrespondenceAgent;
}
