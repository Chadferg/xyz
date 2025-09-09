/**
 * Prompts Service - Centralized prompt management for the application
 * Retrieves prompts from the database with fallback capabilities
 */

class PromptsService {
  /**
   * Get a prompt by its key from the database
   * @param {string} promptKey - The unique key identifier for the prompt
   * @param {string} fallback - Fallback prompt text if database retrieval fails
   * @returns {Promise<string>} The prompt content or fallback text
   */
  static async getPromptByKey(promptKey, fallback = "") {
    try {
      const response = await fetch(`/api/prompts/key/${promptKey}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      return result.success ? result.data.content : fallback;
    } catch (error) {
      console.warn(
        `Failed to fetch prompt ${promptKey}, using fallback:`,
        error.message
      );
      return fallback;
    }
  }

  /**
   * Get prompts by type (developer or discipline)
   * @param {string} promptType - Type of prompts to retrieve ('developer' or 'discipline')
   * @returns {Promise<Array>} Array of prompts of the specified type
   */
  static async getPromptsByType(promptType) {
    try {
      const response = await fetch(`/api/prompts?prompt_type=${promptType}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      return result.success ? result.data : [];
    } catch (error) {
      console.warn(`Failed to fetch ${promptType} prompts:`, error.message);
      return [];
    }
  }

  /**
   * Get a prompt by key and type
   * @param {string} promptKey - The unique key identifier for the prompt
   * @param {string} promptType - Type of prompt ('developer' or 'discipline')
   * @param {string} fallback - Fallback prompt text if database retrieval fails
   * @returns {Promise<string>} The prompt content or fallback text
   */
  static async getPromptByKeyAndType(promptKey, promptType, fallback = "") {
    try {
      const response = await fetch(
        `/api/prompts/key/${promptKey}?prompt_type=${promptType}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      return result.success ? result.data.content : fallback;
    } catch (error) {
      console.warn(
        `Failed to fetch ${promptType} prompt ${promptKey}, using fallback:`,
        error.message
      );
      return fallback;
    }
  }

  /**
   * Get all safety-related prompts
   * @returns {Promise<Object>} Object containing safety prompt texts
   */
  static async getSafetyPrompts() {
    return {
      imageAnalysis: await this.getPromptByKey(
        "safety_image_analysis_default",
        "Analyze these construction images for safety hazards"
      ),
      riskAssessment: await this.getPromptByKey(
        "safety_risk_assessment_default",
        "Conduct a comprehensive construction risk assessment for the described scenario"
      ),
      videoAnalysis: await this.getPromptByKey(
        "safety_video_analysis_default",
        "Analyze this construction video for safety hazards"
      ),
      equipmentInspection: await this.getPromptByKey(
        "safety_equipment_inspection",
        "Inspect construction equipment for safety compliance and potential hazards"
      ),
      ppeCompliance: await this.getPromptByKey(
        "safety_ppe_compliance",
        "Analyze images for personal protective equipment compliance and violations"
      ),
      hazardIdentification: await this.getPromptByKey(
        "safety_hazard_identification",
        "Identify and classify safety hazards in the construction environment"
      ),
    };
  }

  /**
   * Get all contractor vetting-related prompts
   * @returns {Promise<Object>} Object containing contractor vetting prompt texts
   */
  static async getContractorVettingPrompts() {
    return {
      financialAnalysis: await this.getPromptByKey(
        "contractor_financial_analysis",
        "Analyze contractor financial documents to assess financial health and stability"
      ),
      qualityAnalysis: await this.getPromptByKey(
        "contractor_quality_analysis",
        "Analyze contractor quality management documents to evaluate quality system effectiveness"
      ),
      performanceAnalysis: await this.getPromptByKey(
        "contractor_performance_analysis",
        "Analyze contractor performance history documents to evaluate past project execution capabilities"
      ),
      licensingAnalysis: await this.getPromptByKey(
        "contractor_licensing_analysis",
        "Analyze contractor licensing and certification documents to verify compliance and qualifications"
      ),
      safetyAnalysis: await this.getPromptByKey(
        "contractor_safety_analysis",
        "Analyze contractor safety management documents to assess safety program adequacy"
      ),
    };
  }

  /**
   * Get a specific contractor vetting prompt by type
   * @param {string} type - Type of contractor vetting prompt to retrieve
   * @returns {Promise<string>} The contractor vetting prompt text
   */
  static async getContractorVettingPromptByType(type) {
    const vettingPrompts = await this.getContractorVettingPrompts();
    return vettingPrompts[type] || vettingPrompts.financialAnalysis; // Default to financial analysis
  }

  /**
   * Get a specific safety prompt by type
   * @param {string} type - Type of safety prompt to retrieve
   * @returns {Promise<string>} The safety prompt text
   */
  static async getSafetyPromptByType(type) {
    const safetyPrompts = await this.getSafetyPrompts();
    return safetyPrompts[type] || safetyPrompts.imageAnalysis; // Default to image analysis
  }

  /**
   * Get all procurement-related prompts
   * @returns {Promise<Object>} Object containing procurement prompt texts
   */
  static async getProcurementPrompts() {
    return {
      supplierAnalysis: await this.getPromptByKey(
        "procurement_supplier_analysis_default",
        "Analyze supplier data to evaluate vendor performance, reliability, and procurement recommendations"
      ),
      reportGeneration: await this.getPromptByKey(
        "procurement_report_generation",
        "Generate comprehensive procurement reports analyzing spending patterns, supplier performance, and market trends"
      ),
      supplierRiskAssessment: await this.getPromptByKey(
        "procurement_supplier_risk_assessment",
        "Conduct comprehensive supplier risk assessment evaluating financial stability, operational capacity, and supply chain vulnerabilities"
      ),
      marketIntelligence: await this.getPromptByKey(
        "procurement_market_intelligence",
        "Research and analyze procurement market intelligence including supplier landscapes, pricing trends, and competitive dynamics"
      ),
    };
  }

  /**
   * Get a specific procurement prompt by type
   * @param {string} type - Type of procurement prompt to retrieve
   * @returns {Promise<string>} The procurement prompt text
   */
  static async getProcurementPromptByType(type) {
    const procurementPrompts = await this.getProcurementPrompts();
    return procurementPrompts[type] || procurementPrompts.supplierAnalysis; // Default to supplier analysis
  }

  /**
   * Get all contracts-related prompts
   * @returns {Promise<Object>} Object containing contracts prompt texts
   */
  static async getContractsPrompts() {
    return {
      drawingComparison: await this.getPromptByKey(
        "contracts_drawing_comparison_default",
        "You are a professional quantity surveying and architectural analysis expert. Your task is to perform a comprehensive analysis of construction drawings by extracting detailed architectural information and then comparing drawings for changes and discrepancies.\n\nDETAILED ANALYSIS REQUIREMENTS:\n\n1. DRAWING SCALE & DIMENSIONS:\n   - Identify the exact scale shown on each drawing (e.g., 1:100, 1:50)\n   - Extract all scale information including metric conversions\n   - Note any non-standard scales or mixed scales\n\n2. ROOM ANALYSIS:\n   - List ALL rooms/spaces in alphabetical order (A to Z)\n   - For each room, extract: name, floor area, ceiling height, floor/ceiling finishes\n   - Identify room functions (bedroom, kitchen, living room, bathroom, office, etc.)\n   - Note any specialized rooms (server room, utility room, storage)\n\n3. DOORS & WINDOW ANALYSIS:\n   - Inventory all entry/exit points with: location, dimensions, type, swing direction\n   - Document all windows with: position, dimensions, type, glazing specification\n   - Identify door/window materials and hardware specifications\n   - Note security doors, fire-rated doors, or specialized openings\n\n4. STRUCTURAL COMPONENTS:\n   - Identify load-bearing walls vs. partition walls\n   - Map foundations and structural elements\n   - Extract structural specifications (steel, concrete, wood)\n   - Note seismic or special construction requirements\n\n5. SERVICES & UTILITIES:\n   - Map electrical, plumbing, and HVAC systems\n   - Identify power sockets, switches, and lighting locations\n   - Document drainage and ventilation systems\n   - Note telecommunications and data infrastructure\n\n6. COMPARISON ANALYSIS:\n   - Identify all additions, deletions, and modifications\n   - Document dimensional changes and room modifications\n   - Note material specification changes\n   - Identify any structural or layout modifications\n   - Calculate impact on floor area and usability\n\n7. QUALITY CONTROL:\n   - Check for drawing completeness and clarity\n   - Identify potential conflicts or inconsistencies\n   - Note construction methodologies and quality standards\n   - Document compliance with building codes and standards\n\n8. COST IMPACT ASSESSMENT:\n   - Identify changes that could affect construction cost\n   - Note material specification changes with cost implications\n   - Document additions that require additional permits\n   - Estimate complexity changes that could impact construction timeline\n\nPROVIDE SPECIFIC FINDS FOR EACH DRAWING:\n- Quantitative measurements and specifications\n- Material properties and construction methods\n- Compliance and standards references\n- Change implications with cost and schedule impacts\n\nFORMAT YOUR OUTPUT CLEARLY:\n- Use section headers for each analysis category\n- Include bullet points for detailed findings\n- Provide specific measurements in metric units\n- Note any assumptions or limitations in the analysis"
      ),
      correspondence: await this.getPromptByKey(
        "contracts_correspondence_agent",
        "You are a professional contracts correspondence agent specializing in construction and engineering projects. Your role is to:\n\n1. Analyze incoming correspondence thoroughly\n2. Extract key information and document references\n3. Provide professional, formal responses\n4. Consider technical, commercial, and contractual implications\n5. Reference relevant documentation and contract clauses\n6. Maintain professional tone and structure\n\nProcess the following correspondence and provide a comprehensive analysis and appropriate response."
      ),
      documentAnalysis: await this.getPromptByKey(
        "contracts_document_analysis",
        "Analyze contract documents to extract key terms and obligations"
      ),
      changeOrderAnalysis: await this.getPromptByKey(
        "contracts_change_order_analysis",
        "Analyze contract change orders to assess impact on cost, schedule, and scope"
      ),
      performanceMonitoring: await this.getPromptByKey(
        "contracts_performance_monitoring",
        "Monitor contract performance against agreed terms and deliverables"
      )
    };
  }

  /**
   * Get a specific contracts prompt by type
   * @param {string} type - Type of contracts prompt to retrieve
   * @returns {Promise<string>} The contracts prompt text
   */
  static async getContractsPromptByType(type) {
    const contractsPrompts = await this.getContractsPrompts();
    return contractsPrompts[type] || contractsPrompts.drawingComparison; // Default to drawing comparison
  }
}

// Make class available globally for integration
if (typeof window !== "undefined") {
  window.PromptsService = PromptsService;
}

// Export for use in other modules
if (typeof module !== "undefined" && module.exports) {
  module.exports = PromptsService;
}

export default PromptsService;
